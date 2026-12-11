import { NextResponse } from "next/server";
import { requireOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function csvCell(value: unknown): string {
  const str =
    Array.isArray(value)
      ? value.join("; ")
      : value === null || value === undefined
      ? ""
      : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      formFields: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!event || event.organizationId !== org.id) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId") || "";
  const date = searchParams.get("date") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const registrations = await prisma.registration.findMany({
    where: {
      eventId: id,
      ...(categoryId ? { ticketCategoryId: categoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { ticketCategory: { select: { name: true } } },
  });

  const filtered = registrations.filter((reg) => {
    if (date) {
      const regDay = reg.createdAt.toISOString().slice(0, 10);
      if (regDay !== date) return false;
    }
    if (q) {
      const haystack = `${reg.participantName} ${reg.participantEmail} ${
        reg.participantPhone || ""
      } ${reg.registrationCode}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const headers = [
    "Registration ID",
    "Participant Name",
    "Participant Email",
    "Participant Phone",
    "Ticket Category",
    "Registered At",
    ...event.formFields.map((f) => f.label),
  ];

  const rows = filtered.map((reg) => {
    let parsedResponses: Record<string, unknown> = {};
    try {
      parsedResponses = JSON.parse(reg.responses);
    } catch {
      parsedResponses = {};
    }

    return [
      csvCell(reg.registrationCode),
      csvCell(reg.participantName),
      csvCell(reg.participantEmail),
      csvCell(reg.participantPhone || ""),
      csvCell(reg.ticketCategory.name),
      csvCell(reg.createdAt.toISOString()),
      ...event.formFields.map((f) => csvCell(parsedResponses[f.fieldKey])),
    ].join(",");
  });

  const csv = [headers.map(csvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
    },
  });
}

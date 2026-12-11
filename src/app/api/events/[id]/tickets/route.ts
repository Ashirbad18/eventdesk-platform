import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ticketSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Ticket name is required").max(80),
  description: z.string().trim().max(240).optional().default(""),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

const payloadSchema = z.object({
  maxRegistrations: z.number().int().positive().nullable().optional(),
  regStartDate: z.string().nullable().optional(),
  regEndDate: z.string().nullable().optional(),
  categories: z
    .array(ticketSchema)
    .min(1, "At least one ticket category is required"),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      ticketCategories: {
        include: { _count: { select: { registrations: true } } },
      },
    },
  });

  if (!event || event.organizationId !== org.id) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ticket settings" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (
      d.regStartDate &&
      d.regEndDate &&
      new Date(d.regStartDate) > new Date(d.regEndDate)
    ) {
      return NextResponse.json(
        { error: "Registration end date must be after start date" },
        { status: 400 }
      );
    }

    const existingMap = new Map(event.ticketCategories.map((c) => [c.id, c]));
    const incomingIds = new Set(
      d.categories.map((c) => c.id).filter((cid): cid is string => Boolean(cid))
    );

    // Protect categories that already have registrations
    for (const existing of event.ticketCategories) {
      if (!incomingIds.has(existing.id) && existing._count.registrations > 0) {
        return NextResponse.json(
          {
            error: `Cannot remove "${existing.name}" because ${existing._count.registrations} registration(s) already use it.`,
          },
          { status: 400 }
        );
      }
    }

    for (const cat of d.categories) {
      if (cat.id && existingMap.has(cat.id)) {
        const regCount = existingMap.get(cat.id)!._count.registrations;
        if (cat.quantity < regCount) {
          return NextResponse.json(
            {
              error: `"${cat.name}" already has ${regCount} registrations; quantity cannot be lower.`,
            },
            { status: 400 }
          );
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id },
        data: {
          maxRegistrations:
            d.maxRegistrations !== undefined ? d.maxRegistrations : null,
          regStartDate: d.regStartDate ? new Date(d.regStartDate) : null,
          regEndDate: d.regEndDate ? new Date(d.regEndDate) : null,
        },
      });

      const toDelete = event.ticketCategories
        .filter((c) => !incomingIds.has(c.id))
        .map((c) => c.id);

      if (toDelete.length > 0) {
        await tx.ticketCategory.deleteMany({
          where: { id: { in: toDelete }, eventId: id },
        });
      }

      for (let i = 0; i < d.categories.length; i++) {
        const cat = d.categories[i];
        if (cat.id && existingMap.has(cat.id)) {
          await tx.ticketCategory.update({
            where: { id: cat.id },
            data: {
              name: cat.name,
              description: cat.description || "",
              quantity: cat.quantity,
              sortOrder: i,
            },
          });
        } else {
          await tx.ticketCategory.create({
            data: {
              eventId: id,
              name: cat.name,
              description: cat.description || "",
              quantity: cat.quantity,
              sortOrder: i,
            },
          });
        }
      }
    });

    const updated = await prisma.ticketCategory.findMany({
      where: { eventId: id },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { registrations: true } } },
    });

    return NextResponse.json({ ticketCategories: updated });
  } catch (err) {
    console.error("[Save tickets error]", err);
    return NextResponse.json(
      { error: "Failed to save ticket categories" },
      { status: 500 }
    );
  }
}

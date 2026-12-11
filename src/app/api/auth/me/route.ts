import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ organization: org });
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[+]?[\d\s()-]{7,18}$/),
  description: z.string().trim().max(1000).optional().default(""),
  logoUrl: z.string().trim().nullable().optional(),
});

export async function PATCH(request: Request) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const updated = await prisma.organization.update({
      where: { id: org.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        description: parsed.data.description,
        logoUrl: parsed.data.logoUrl ?? org.logoUrl,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        description: true,
      },
    });

    return NextResponse.json({ organization: updated });
  } catch (err) {
    console.error("[Profile update error]", err);
    return NextResponse.json(
      { error: "Failed to update organization profile" },
      { status: 500 }
    );
  }
}

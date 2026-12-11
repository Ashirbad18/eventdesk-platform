import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse || !admin) return errorResponse!;

  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
    }),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        organization: { select: { id: true, name: true, email: true } },
        _count: { select: { registrations: true } },
      },
    }),
    prisma.registration.count(),
  ]);

  return NextResponse.json({
    admin,
    stats: {
      totalOrganizations: organizations.length,
      totalEvents: events.length,
      totalRegistrations,
      publishedEvents: events.filter((e) => e.status === "published" && !e.isTakedown).length,
    },
    organizations,
    events,
  });
}

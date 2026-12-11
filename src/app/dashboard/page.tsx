import { redirect } from "next/navigation";
import { AppNav } from "@/components/AppNav";
import { DashboardClient } from "@/components/DashboardClient";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const org = await getCurrentOrganization();
  if (!org) {
    redirect("/login");
  }

  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { eventDate: "asc" },
    include: {
      ticketCategories: {
        select: { quantity: true },
      },
      _count: { select: { registrations: true } },
    },
  });

  const recentRegistrations = await prisma.registration.findMany({
    where: { event: { organizationId: org.id } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      event: { select: { id: true, name: true, slug: true } },
      ticketCategory: { select: { name: true } },
    },
  });

  const serializedEvents = events.map((e) => ({
    id: e.id,
    slug: e.slug,
    name: e.name,
    category: e.category,
    eventDate: e.eventDate.toISOString(),
    startTime: e.startTime,
    endTime: e.endTime,
    mode: e.mode,
    venue: e.venue,
    status: e.status,
    isTakedown: e.isTakedown,
    maxRegistrations: e.maxRegistrations,
    totalCapacity:
      e.maxRegistrations ??
      e.ticketCategories.reduce((sum, t) => sum + t.quantity, 0),
    registrationCount: e._count.registrations,
  }));

  const serializedRegistrations = recentRegistrations.map((r) => ({
    id: r.id,
    registrationCode: r.registrationCode,
    participantName: r.participantName,
    participantEmail: r.participantEmail,
    ticketName: r.ticketCategory.name,
    eventId: r.event.id,
    eventName: r.event.name,
    createdAt: r.createdAt.toISOString(),
  }));

  const stats = {
    totalEvents: serializedEvents.length,
    activeEvents: serializedEvents.filter(
      (e) => e.status === "published" && !e.isTakedown
    ).length,
    totalRegistrations: serializedEvents.reduce(
      (s, e) => s + e.registrationCount,
      0
    ),
  };

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav orgName={org.name} orgLogoUrl={org.logoUrl} />
      <DashboardClient
        orgName={org.name}
        stats={stats}
        events={serializedEvents}
        recentRegistrations={serializedRegistrations}
      />
    </div>
  );
}

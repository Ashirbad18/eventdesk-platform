import { AppNav } from "@/components/AppNav";
import {
  HomeEventsExplorer,
  PublicEventSummary,
} from "@/components/HomeEventsExplorer";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const org = await getCurrentOrganization();

  const publishedEvents = await prisma.event.findMany({
    where: {
      status: "published",
      isTakedown: false,
      organization: { isActive: true },
    },
    orderBy: { eventDate: "asc" },
    take: 24,
    include: {
      organization: { select: { name: true, logoUrl: true } },
      ticketCategories: { select: { quantity: true } },
      _count: { select: { registrations: true } },
    },
  });

  const summaries: PublicEventSummary[] = publishedEvents.map((ev) => {
    const totalCapacity =
      ev.maxRegistrations ??
      ev.ticketCategories.reduce((s, t) => s + t.quantity, 0);
    const registeredCount = ev._count.registrations;
    return {
      id: ev.id,
      slug: ev.slug,
      name: ev.name,
      description: ev.description,
      category: ev.category,
      mode: ev.mode,
      eventDate: ev.eventDate.toISOString(),
      startTime: ev.startTime,
      venue: ev.venue,
      bannerUrl: ev.bannerUrl,
      organizationName: ev.organization.name,
      organizationLogoUrl: ev.organization.logoUrl,
      registeredCount,
      totalCapacity,
      remaining: Math.max(0, totalCapacity - registeredCount),
    };
  });

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav orgName={org?.name} orgLogoUrl={org?.logoUrl} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <HomeEventsExplorer events={summaries} isSignedIn={Boolean(org)} />
      </main>
    </div>
  );
}

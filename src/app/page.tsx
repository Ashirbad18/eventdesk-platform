import Link from "next/link";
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
    const totalCap =
      ev.maxRegistrations ??
      ev.ticketCategories.reduce((s, t) => s + t.quantity, 0);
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
      organizationName: ev.organization.name,
      remaining: Math.max(0, totalCap - ev._count.registrations),
    };
  });

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav orgName={org?.name} orgLogoUrl={org?.logoUrl} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="border-b border-[#e4e4e0] pb-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[#6b6b66]">
              Event pages & attendee operations
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
              Publish event pages and collect registrations without code.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6b6b66] sm:text-base">
              Built for student clubs, developer communities, and teams running
              free events. Design your page, configure ticket caps, and export
              check-in lists.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={org ? "/events/new" : "/register"}
                className="rounded-md bg-[#141413] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28]"
              >
                {org ? "Create an event" : "Create organization"}
              </Link>
              <Link
                href={org ? "/dashboard" : "/login"}
                className="rounded-md border border-[#e4e4e0] bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-[#f2f2ee]"
              >
                {org ? "Open dashboard" : "Sign in"}
              </Link>
            </div>
          </div>
        </section>

        <HomeEventsExplorer events={summaries} />
      </main>
    </div>
  );
}

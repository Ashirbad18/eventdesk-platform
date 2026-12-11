import { ArrowUpRight, Calendar, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { AppNav } from "@/components/AppNav";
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
    take: 12,
    include: {
      organization: { select: { name: true, logoUrl: true } },
      ticketCategories: { select: { quantity: true } },
      _count: { select: { registrations: true } },
    },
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

        <section className="pt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#141413]">
              Live public events
            </h2>
            <span className="font-mono text-xs text-[#6b6b66] tabular-nums">
              {publishedEvents.length} published
            </span>
          </div>

          {publishedEvents.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-[#d0d0c9] bg-white p-10 text-center">
              <p className="text-sm font-medium text-[#141413]">
                No published events yet
              </p>
              <p className="mt-1 text-xs text-[#6b6b66]">
                Sign up as an organization to publish your first event page.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {publishedEvents.map((ev) => {
                const totalCap =
                  ev.maxRegistrations ??
                  ev.ticketCategories.reduce((s, t) => s + t.quantity, 0);
                const remaining = Math.max(
                  0,
                  totalCap - ev._count.registrations
                );
                return (
                  <Link
                    key={ev.id}
                    href={`/event/${ev.slug}`}
                    className="group flex flex-col justify-between rounded-lg border border-[#e4e4e0] bg-white p-5 transition-colors hover:border-[#141413]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#f2f2ee] px-2 py-0.5 text-[11px] font-medium text-[#141413]">
                          {ev.category}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#6b6b66] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#141413]" />
                      </div>

                      <h3 className="mt-3 text-base font-semibold text-[#141413]">
                        {ev.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6b6b66]">
                        {ev.description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-1.5 border-t border-[#f0f0ec] pt-3 text-xs text-[#6b6b66]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {new Date(ev.eventDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · {ev.startTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1 font-mono text-[11px] tabular-nums">
                        <span className="text-[#141413]">
                          {ev.organization.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0d6e4f]">
                          <Users className="h-3 w-3" />
                          {remaining} left
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

"use client";

import {
  ArrowUpRight,
  Calendar,
  ExternalLink,
  MapPin,
  Plus,
  Settings2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface DashboardEvent {
  id: string;
  slug: string;
  name: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  mode: string;
  venue: string;
  status: string;
  isTakedown: boolean;
  totalCapacity: number;
  registrationCount: number;
}

interface RecentReg {
  id: string;
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  ticketName: string;
  eventId: string;
  eventName: string;
  createdAt: string;
}

interface DashboardClientProps {
  orgName: string;
  stats: {
    totalEvents: number;
    activeEvents: number;
    totalRegistrations: number;
  };
  events: DashboardEvent[];
  recentRegistrations: RecentReg[];
}

const STATUS_BADGE: Record<string, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  draft: "border-[#e4e4e0] bg-[#f7f7f5] text-[#6b6b66]",
  closed: "border-amber-200 bg-amber-50 text-amber-800",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

export function DashboardClient({
  orgName,
  stats,
  events,
  recentRegistrations,
}: DashboardClientProps) {
  const [tab, setTab] = useState<"upcoming" | "past" | "all">("upcoming");
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const upcomingEvents = events.filter((e) => new Date(e.eventDate) >= now);
  const pastEvents = events
    .filter((e) => new Date(e.eventDate) < now)
    .reverse();

  const displayedEvents =
    tab === "upcoming"
      ? upcomingEvents
      : tab === "past"
      ? pastEvents
      : events;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#6b6b66]">
            Organization workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#141413]">
            {orgName}
          </h1>
        </div>
        <Link
          href="/events/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#141413] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28]"
        >
          <Plus className="h-4 w-4" />
          <span>New event</span>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">Total events</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {stats.totalEvents}
          </p>
        </div>
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">Active published</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#0d6e4f] tabular-nums">
            {stats.activeEvents}
          </p>
        </div>
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">
            Total registrations
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {stats.totalRegistrations}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Events list */}
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#e4e4e0] pb-3">
            <div className="flex items-center gap-1">
              {(
                [
                  ["upcoming", `Upcoming (${upcomingEvents.length})`],
                  ["past", `Past (${pastEvents.length})`],
                  ["all", `All (${events.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === key
                      ? "bg-[#141413] text-white"
                      : "text-[#6b6b66] hover:bg-white hover:text-[#141413]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {displayedEvents.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-[#d0d0c9] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#141413]">
                No {tab === "all" ? "" : tab} events
              </p>
              <p className="mt-1 text-xs text-[#6b6b66]">
                Create an event to design its landing page and open
                registrations.
              </p>
              <Link
                href="/events/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Create event
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {displayedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-[#e4e4e0] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium capitalize ${
                          STATUS_BADGE[ev.status] || STATUS_BADGE.draft
                        }`}
                      >
                        {ev.isTakedown ? "Taken down" : ev.status}
                      </span>
                      <span className="text-[11px] text-[#6b6b66]">
                        {ev.category}
                      </span>
                    </div>

                    <Link
                      href={`/events/${ev.id}`}
                      className="mt-1.5 block truncate text-base font-semibold text-[#141413] hover:underline"
                    >
                      {ev.name}
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b6b66]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(ev.eventDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {ev.startTime}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {ev.venue}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#f0f0ec] pt-3 sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="font-mono text-sm font-semibold text-[#141413] tabular-nums">
                        {ev.registrationCount} / {ev.totalCapacity}
                      </p>
                      <p className="text-[11px] text-[#6b6b66]">registered</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {ev.status === "published" && !ev.isTakedown && (
                        <Link
                          href={`/event/${ev.slug}`}
                          target="_blank"
                          title="Open public page"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#e4e4e0] text-[#6b6b66] hover:border-[#141413] hover:text-[#141413]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <Link
                        href={`/events/${ev.id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-white px-3 text-xs font-medium text-[#141413] hover:border-[#141413]"
                      >
                        <Settings2 className="h-3.5 w-3.5" />
                        Manage
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent registrations */}
        <section>
          <div className="border-b border-[#e4e4e0] pb-3">
            <h2 className="text-sm font-semibold text-[#141413]">
              Recent registrations
            </h2>
          </div>

          <div className="mt-4 rounded-lg border border-[#e4e4e0] bg-white">
            {recentRegistrations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6b6b66]">
                No registrations recorded yet.
              </div>
            ) : (
              <ul className="divide-y divide-[#f0f0ec]">
                {recentRegistrations.map((reg) => (
                  <li key={reg.id} className="p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#141413]">
                          {reg.participantName}
                        </p>
                        <p className="truncate text-xs text-[#6b6b66]">
                          {reg.participantEmail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded bg-[#f7f7f5] px-1.5 py-0.5 font-mono text-[10px] text-[#6b6b66]">
                        {reg.ticketName}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#6b6b66]">
                      <Link
                        href={`/events/${reg.eventId}?tab=attendees`}
                        className="inline-flex items-center gap-0.5 truncate font-medium text-[#141413] hover:underline"
                      >
                        <span className="truncate">{reg.eventName}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                      </Link>
                      <span className="font-mono">
                        {new Date(reg.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import {
  ArrowUpRight,
  Calendar,
  FileSpreadsheet,
  LayoutTemplate,
  ListChecks,
  MapPin,
  QrCode,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface PublicEventSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  mode: string;
  eventDate: string;
  startTime: string;
  venue: string;
  organizationName: string;
  remaining: number;
}

const WORKFLOW_TABS = [
  {
    id: "builder",
    step: "01",
    label: "Page builder",
    title: "Visual split-pane page editor",
    summary:
      "Choose a template, toggle or drag-reorder 7 sections, customize accent colors and fonts, and preview mobile or desktop live before publishing.",
    icon: LayoutTemplate,
    previewItems: [
      { left: "Template", right: "Editorial / Split" },
      { left: "Sections", right: "Drag & drop reorder" },
      { left: "Public link", right: "/event/your-slug" },
    ],
  },
  {
    id: "forms",
    step: "02",
    label: "Forms & capacity",
    title: "Custom fields with automatic seat caps",
    summary:
      "Add text, dropdown, radio, checkbox, date, or file-upload fields and cap each free ticket tier with automatic registration cutoffs.",
    icon: ListChecks,
    previewItems: [
      { left: "Field types", right: "10 supported types" },
      { left: "Validation", right: "Client + Server rules" },
      { left: "Ticket tiers", right: "General · Student · VIP" },
    ],
  },
  {
    id: "checkin",
    step: "03",
    label: "QR passes & CSV",
    title: "Instant passes and one-click exports",
    summary:
      "Attendees receive a unique registration ID, confirmation email, and downloadable QR pass while organizers filter and export CSV lists.",
    icon: FileSpreadsheet,
    previewItems: [
      { left: "Pass format", right: "REG-ID + QR PNG" },
      { left: "Filtering", right: "Name, tier & date" },
      { left: "Export", right: "Filtered CSV download" },
    ],
  },
] as const;

export function HomeEventsExplorer({
  events,
}: {
  events: PublicEventSummary[];
}) {
  const [activeTab, setActiveTab] = useState<(typeof WORKFLOW_TABS)[number]["id"]>(
    "builder"
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [mode, setMode] = useState("all");

  const categories = useMemo(() => {
    const set = new Set(events.map((e) => e.category));
    return ["All", ...Array.from(set)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (category !== "All" && ev.category !== category) return false;
      if (mode !== "all" && ev.mode !== mode) return false;
      if (q) {
        const hay = `${ev.name} ${ev.venue} ${ev.organizationName} ${ev.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, search, category, mode]);

  const currentWorkflow =
    WORKFLOW_TABS.find((t) => t.id === activeTab) || WORKFLOW_TABS[0];
  const WorkflowIcon = currentWorkflow.icon;

  return (
    <>
      {/* Interactive 3-Step Product Strip */}
      <section className="mt-10 rounded-xl border border-[#e4e4e0] bg-white p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#6b6b66]">
              How EventDesk works
            </p>
            <div className="space-y-1.5 pt-1">
              {WORKFLOW_TABS.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? "border-[#141413] bg-[#fafaf8]"
                        : "border-transparent hover:bg-[#f7f7f5]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs ${
                          active ? "font-semibold text-[#0d6e4f]" : "text-[#6b6b66]"
                        }`}
                      >
                        {item.step}
                      </span>
                      <span className="text-sm font-medium text-[#141413]">
                        {item.label}
                      </span>
                    </div>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-[#0d6e4f]" : "bg-transparent"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[#e4e4e0] bg-[#f7f7f5] p-5 lg:col-span-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#141413]">
                  <WorkflowIcon className="h-4 w-4 text-[#0d6e4f]" />
                  <span>{currentWorkflow.title}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6b6b66]">
                  {currentWorkflow.summary}
                </p>
              </div>
              {activeTab === "checkin" && (
                <QrCode className="h-7 w-7 shrink-0 text-[#141413]" strokeWidth={1.5} />
              )}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {currentWorkflow.previewItems.map((row) => (
                <div
                  key={row.left}
                  className="rounded-md border border-[#e4e4e0] bg-white px-3 py-2.5"
                >
                  <p className="font-mono text-[10px] uppercase text-[#6b6b66]">
                    {row.left}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#141413]">
                    {row.right}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Public Events Filter & Grid */}
      <section className="pt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-[#141413]">
              Live public events
            </h2>
            <span className="font-mono text-xs text-[#6b6b66] tabular-nums">
              {filteredEvents.length} of {events.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#6b6b66]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events or city..."
                className="h-8 w-full rounded-md border border-[#e4e4e0] bg-white pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
              />
            </div>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="h-8 rounded-md border border-[#e4e4e0] bg-white px-2.5 text-xs text-[#141413] focus:border-[#141413] focus:outline-none"
            >
              <option value="all">All formats</option>
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  category === cat
                    ? "border-[#141413] bg-[#141413] text-white"
                    : "border-[#e4e4e0] bg-white text-[#6b6b66] hover:text-[#141413]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-[#d0d0c9] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#141413]">
              {events.length === 0
                ? "No published events yet"
                : "No events match your filters"}
            </p>
            <p className="mt-1 text-xs text-[#6b6b66]">
              {events.length === 0
                ? "Sign up as an organization to publish your first event page."
                : "Try clearing the search query or selecting a different category."}
            </p>
            {events.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setMode("all");
                }}
                className="mt-4 rounded-md border border-[#e4e4e0] bg-[#fafaf8] px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => (
              <Link
                key={ev.id}
                href={`/event/${ev.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-[#e4e4e0] bg-white p-5 transition-colors hover:border-[#141413]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-[#f2f2ee] px-2 py-0.5 text-[11px] font-medium text-[#141413]">
                        {ev.category}
                      </span>
                      <span className="rounded border border-[#e4e4e0] px-1.5 py-0.5 text-[10px] capitalize text-[#6b6b66]">
                        {ev.mode}
                      </span>
                    </div>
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
                    <span className="text-[#141413]">{ev.organizationName}</span>
                    <span className="inline-flex items-center gap-1 text-[#0d6e4f]">
                      <Users className="h-3 w-3" />
                      {ev.remaining} left
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

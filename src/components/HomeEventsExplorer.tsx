"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Download,
  FileSpreadsheet,
  Layers,
  MapPin,
  QrCode,
  Search,
  SlidersHorizontal,
  Ticket,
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
  bannerUrl: string | null;
  organizationName: string;
  organizationLogoUrl: string | null;
  registeredCount: number;
  totalCapacity: number;
  remaining: number;
}

const HERO_PRESETS = [
  {
    id: "editorial",
    label: "Editorial",
    accent: "#0D6E4F",
    badge: "Conference · Offline",
    title: "TechFest Summit 2027",
    date: "FRI, 01 JAN · 09:30",
    venue: "Innovation Park, Bengaluru",
    seatsLeft: 244,
    totalSeats: 250,
    tickets: [
      { name: "General", left: 117 },
      { name: "Student Pass", left: 98 },
      { name: "VIP", left: 29 },
    ],
  },
  {
    id: "split",
    label: "Split Dark",
    accent: "#1D4ED8",
    badge: "Workshop · Hybrid",
    title: "Systems Design Lab",
    date: "SAT, 16 JAN · 14:00",
    venue: "Indiranagar + Livestream",
    seatsLeft: 42,
    totalSeats: 80,
    tickets: [
      { name: "In-Person", left: 12 },
      { name: "Online Pass", left: 30 },
    ],
  },
  {
    id: "warm",
    label: "Studio Amber",
    accent: "#B45309",
    badge: "Meetup · In-Person",
    title: "Founders & Builders #15",
    date: "THU, 28 JAN · 18:30",
    venue: "Koramangala Loft",
    seatsLeft: 18,
    totalSeats: 60,
    tickets: [
      { name: "Community", left: 14 },
      { name: "Speaker Guest", left: 4 },
    ],
  },
] as const;

const WORKFLOW_TABS = [
  {
    id: "builder",
    step: "01",
    label: "No-code page builder",
    title: "Split-pane visual editor with live mobile & desktop preview",
    summary:
      "Switch between Editorial and Split layouts, customize surface tints, fonts, and accent colors, and drag-and-drop reorder 7 event sections.",
    icon: Layers,
    highlights: [
      "Editorial & Split templates",
      "Drag-and-drop section order",
      "Instant WYSIWYG preview",
    ],
  },
  {
    id: "forms",
    step: "02",
    label: "Dynamic forms & caps",
    title: "Custom participant fields backed by atomic seat limits",
    summary:
      "Collect exactly what you need across 10 field types with client + server validation, ticket tiers, and automatic cutoffs when seats fill.",
    icon: SlidersHorizontal,
    highlights: [
      "10 dynamic field types",
      "Per-tier & overall event caps",
      "Auto-close on deadline or sellout",
    ],
  },
  {
    id: "checkin",
    step: "03",
    label: "QR passes & CSV ops",
    title: "Verified registration passes and instant attendee exports",
    summary:
      "Every registrant gets a unique code, confirmation email, and downloadable QR pass. Organizers search, filter, and export CSV in one click.",
    icon: FileSpreadsheet,
    highlights: [
      "Unique REG-ID + QR pass PNG",
      "Search & filter by tier or date",
      "Filtered CSV check-in export",
    ],
  },
] as const;

const CATEGORY_TINT: Record<string, string> = {
  Conference: "#0D6E4F",
  Workshop: "#1D4ED8",
  Hackathon: "#B45309",
  Meetup: "#141413",
  Webinar: "#0F766E",
  Cultural: "#BE123C",
};

export function HomeEventsExplorer({
  events,
  isSignedIn,
}: {
  events: PublicEventSummary[];
  isSignedIn: boolean;
}) {
  const [heroTheme, setHeroTheme] =
    useState<(typeof HERO_PRESETS)[number]["id"]>("editorial");
  const [activeTab, setActiveTab] =
    useState<(typeof WORKFLOW_TABS)[number]["id"]>("builder");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [mode, setMode] = useState("all");

  const activePreset =
    HERO_PRESETS.find((p) => p.id === heroTheme) || HERO_PRESETS[0];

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
        const hay =
          `${ev.name} ${ev.venue} ${ev.organizationName} ${ev.category}`.toLowerCase();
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
      {/* Editorial Split Hero */}
      <section className="grid gap-10 border-b border-[#e4e4e0] pb-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e4e4e0] bg-white px-3 py-1 text-[11px] font-medium text-[#141413]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0d6e4f]" />
            <span>Free event pages · Dynamic forms · QR check-in</span>
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#141413] sm:text-5xl sm:leading-[1.08]">
            Launch event pages{" "}
            <span className="font-serif font-normal italic text-[#0d6e4f]">
              people actually enjoy
            </span>{" "}
            registering for.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#575752] sm:text-base">
            Build custom event landing pages, configure free ticket tiers with
            live seat caps, issue QR passes, and export attendee lists—all from
            one crisp workspace.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={isSignedIn ? "/events/new" : "/register"}
              className="inline-flex items-center gap-2 rounded-md bg-[#141413] px-5 py-2.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[#2a2a28]"
            >
              <span>{isSignedIn ? "Create new event" : "Start hosting free"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={isSignedIn ? "/dashboard" : "/event/techfest-2027"}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d6d0] bg-white px-4 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:border-[#141413]"
            >
              <span>
                {isSignedIn ? "Open dashboard" : "View live sample event"}
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#6b6b66]" />
            </Link>
          </div>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-[#e4e4e0] pt-5">
            <div>
              <p className="font-mono text-lg font-semibold text-[#141413] tabular-nums">
                2
              </p>
              <p className="text-[11px] text-[#6b6b66]">Page templates</p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#141413] tabular-nums">
                10
              </p>
              <p className="text-[11px] text-[#6b6b66]">Form field types</p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#0d6e4f] tabular-nums">
                100%
              </p>
              <p className="text-[11px] text-[#6b6b66]">Free ticket flow</p>
            </div>
          </div>
        </div>

        {/* Interactive Live Event Preview Card */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#e0e0da] bg-[#efeee9] p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="font-mono text-[11px] text-[#575752]">
                INTERACTIVE PAGE PREVIEW
              </span>
              <div className="flex items-center gap-1 rounded-md border border-[#deded7] bg-white p-0.5">
                {HERO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setHeroTheme(preset.id)}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      heroTheme === preset.id
                        ? "bg-[#141413] text-white"
                        : "text-[#6b6b66] hover:text-[#141413]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e4e4e0] bg-white shadow-sm">
              {/* Top Mini Event Banner */}
              <div
                className="flex items-center justify-between px-5 py-3 text-white transition-colors duration-300"
                style={{ backgroundColor: activePreset.accent }}
              >
                <span className="font-mono text-[11px] tracking-wide uppercase opacity-90">
                  {activePreset.badge}
                </span>
                <span className="rounded bg-white/20 px-2 py-0.5 font-mono text-[10px]">
                  FREE ENTRY
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[#141413]">
                      {activePreset.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#6b6b66]">
                      {activePreset.date} · {activePreset.venue}
                    </p>
                  </div>
                  <div className="hidden h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-[#e4e4e0] bg-[#fafaf8] sm:flex">
                    <QrCode className="h-5 w-5 text-[#141413]" strokeWidth={1.6} />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {activePreset.tickets.map((t, idx) => (
                    <div
                      key={t.name}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs ${
                        idx === 0
                          ? "border-[#141413] bg-[#fafaf8]"
                          : "border-[#ecece6] bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              idx === 0 ? activePreset.accent : "#d0d0c9",
                          }}
                        />
                        <span className="font-medium text-[#141413]">
                          {t.name}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#6b6b66] tabular-nums">
                        {t.left} left
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#f0f0ec] pt-3.5 text-xs">
                  <span className="font-mono text-[11px] text-[#6b6b66] tabular-nums">
                    {activePreset.seatsLeft} / {activePreset.totalSeats} seats open
                  </span>
                  <Link
                    href="/event/techfest-2027"
                    style={{ backgroundColor: activePreset.accent }}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                  >
                    <span>Open live page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Product Capabilities + Interactive Workflow */}
      <section className="mt-12 grid gap-4 lg:grid-cols-12">
        {/* Interactive 3-Step Switcher Card */}
        <div className="rounded-xl border border-[#e4e4e0] bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f0ec] pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#6b6b66]">
                End-to-end workflow
              </p>
              <h2 className="mt-0.5 text-base font-semibold text-[#141413]">
                Built for organizers & participants
              </h2>
            </div>

            <div className="flex flex-wrap gap-1">
              {WORKFLOW_TABS.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#141413] text-white"
                        : "bg-[#f7f7f5] text-[#575752] hover:text-[#141413]"
                    }`}
                  >
                    {item.step} · {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-12 sm:items-center">
            <div className="sm:col-span-7">
              <div className="inline-flex items-center gap-2 rounded bg-[#eef5f2] px-2.5 py-1 text-xs font-medium text-[#0d6e4f]">
                <WorkflowIcon className="h-3.5 w-3.5" />
                <span>{currentWorkflow.label}</span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-[#141413]">
                {currentWorkflow.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#575752] sm:text-sm">
                {currentWorkflow.summary}
              </p>
            </div>

            <div className="space-y-2 sm:col-span-5">
              {currentWorkflow.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 rounded-lg border border-[#e4e4e0] bg-[#fafaf8] px-3 py-2.5 text-xs font-medium text-[#141413]"
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0d6e4f] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contrast Dark Ink Bento Card */}
        <div className="flex flex-col justify-between rounded-xl bg-[#141413] p-6 text-white lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
                Check-in ready
              </span>
              <Ticket className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="mt-3 text-lg font-semibold">
              QR passes & filtered CSV export
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              Every registration generates a scannable QR pass and updates live
              category counts atomically.
            </p>
          </div>

          <div className="mt-6 rounded-lg border border-white/15 bg-white/5 p-3.5">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-white/60">PASS ID</span>
              <span className="text-emerald-400">REG-2026-A104F1</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-white/80">
              <span>Student Pass · Free</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-white/60">
                <Download className="h-3 w-3" /> PNG / CSV
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Public Events Directory */}
      <section className="pt-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e4e4e0] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#6b6b66]">
              Explore directory
            </p>
            <div className="mt-1 flex items-center gap-3">
              <h2 className="text-xl font-semibold tracking-tight text-[#141413]">
                Live public events
              </h2>
              <span className="rounded-full border border-[#e4e4e0] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#575752] tabular-nums">
                {filteredEvents.length} of {events.length}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[210px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6b6b66]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, venue, org..."
                className="h-9 w-full rounded-md border border-[#e4e4e0] bg-white pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
              />
            </div>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="h-9 rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs leading-tight text-[#141413] focus:border-[#141413] focus:outline-none"
            >
              <option value="all">All formats</option>
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? "border-[#141413] bg-[#141413] text-white"
                    : "border-[#d8d8d0] bg-white text-[#3f3f3c] hover:border-[#141413]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#d0d0c9] bg-white p-10 text-center">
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
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => {
              const dt = new Date(ev.eventDate);
              const monthShort = dt
                .toLocaleDateString("en-IN", { month: "short" })
                .toUpperCase();
              const dayNum = String(dt.getDate()).padStart(2, "0");
              const catColor = CATEGORY_TINT[ev.category] || "#0D6E4F";
              const fillPct =
                ev.totalCapacity > 0
                  ? Math.min(
                      100,
                      Math.round((ev.registeredCount / ev.totalCapacity) * 100)
                    )
                  : 0;

              return (
                <Link
                  key={ev.id}
                  href={`/event/${ev.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#e4e4e0] bg-white transition-all hover:-translate-y-0.5 hover:border-[#141413] hover:shadow-md"
                >
                  {/* Visual Card Header */}
                  {ev.bannerUrl ? (
                    <div className="relative h-36 w-full overflow-hidden border-b border-[#e4e4e0] bg-[#f7f7f5]">
                      <img
                        src={ev.bannerUrl}
                        alt={ev.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute left-3 top-3 flex flex-col items-center rounded-lg border border-[#e4e4e0] bg-white px-2.5 py-1 shadow-xs">
                        <span className="font-mono text-[9px] font-semibold text-[#0d6e4f]">
                          {monthShort}
                        </span>
                        <span className="font-mono text-sm font-bold leading-none text-[#141413]">
                          {dayNum}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative flex h-28 flex-col justify-between border-b border-[#e4e4e0] p-4"
                      style={{
                        backgroundColor: "#fafaf8",
                        borderTop: `3px solid ${catColor}`,
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="rounded px-2 py-0.5 text-[11px] font-medium text-white"
                            style={{ backgroundColor: catColor }}
                          >
                            {ev.category}
                          </span>
                          <span className="rounded border border-[#e4e4e0] bg-white px-2 py-0.5 text-[10px] font-medium capitalize text-[#575752]">
                            {ev.mode}
                          </span>
                        </div>

                        <div className="flex flex-col items-center rounded-md border border-[#e4e4e0] bg-white px-2 py-1">
                          <span className="font-mono text-[9px] font-semibold text-[#0d6e4f]">
                            {monthShort}
                          </span>
                          <span className="font-mono text-xs font-bold leading-tight text-[#141413]">
                            {dayNum}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between font-mono text-[10px] text-[#6b6b66]">
                        <span>/event/{ev.slug}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#6b6b66] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#141413]" />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="text-base font-semibold text-[#141413] group-hover:underline">
                        {ev.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#575752]">
                        {ev.description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2.5 border-t border-[#f0f0ec] pt-3.5 text-xs text-[#575752]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6b6b66]" />
                        <span>
                          {dt.toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · {ev.startTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6b6b66]" />
                        <span className="truncate">{ev.venue}</span>
                      </div>

                      <div className="pt-1">
                        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                          <span className="truncate font-sans font-medium text-[#141413]">
                            {ev.organizationName}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[#0d6e4f]">
                            <Users className="h-3 w-3" />
                            {ev.remaining} left
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f0f0ec]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.max(4, fillPct)}%`,
                              backgroundColor: catColor,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

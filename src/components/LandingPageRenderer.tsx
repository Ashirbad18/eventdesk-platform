"use client";

import {
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Globe,
  Mail,
  MapPin,
  Phone,
  Video,
} from "lucide-react";
import { useState } from "react";
import { PublicEventData } from "@/lib/public-event";
import {
  FaqItem,
  LandingSection,
  ScheduleItem,
  SpeakerItem,
  SponsorItem,
} from "@/lib/types";
import { PublicRegistrationWidget } from "./PublicRegistrationWidget";

interface LandingPageRendererProps {
  event: PublicEventData;
  isPreview?: boolean;
}

const SURFACE_BG: Record<string, string> = {
  paper: "#F7F7F5",
  white: "#FFFFFF",
  slate: "#F1F5F9",
};

const FONT_CLASS: Record<string, string> = {
  sans: "font-sans",
  serif: "font-serif",
  mono: "font-mono",
};

function toIcsTimestamp(dateIso: string, timeStr: string): string {
  const d = new Date(dateIso);
  const [hh = "09", mm = "00"] = timeStr.split(":");
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}T${hh.padStart(2, "0")}${mm.padStart(2, "0")}00`;
}

export function LandingPageRenderer({
  event,
  isPreview = false,
}: LandingPageRendererProps) {
  const [copied, setCopied] = useState(false);

  const cfg = event.landingConfig;
  const bgColor = SURFACE_BG[cfg.surfaceTint] || "#F7F7F5";
  const fontClass = FONT_CLASS[cfg.fontStyle] || "font-sans";
  const accent = cfg.accentColor || "#0D6E4F";
  const heroImage = cfg.heroImageUrl || event.bannerUrl || "";
  const enabledSections = cfg.sections.filter((s) => s.enabled);

  const formattedDate = new Date(event.eventDate).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function handleCopyLink() {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/event/${event.slug}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownloadIcs() {
    const start = toIcsTimestamp(event.eventDate, event.startTime);
    const end = toIcsTimestamp(event.eventDate, event.endTime);
    const escapeIcs = (s: string) =>
      s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//EventDesk//Event Calendar//EN",
      "BEGIN:VEVENT",
      `UID:${event.slug}@eventdesk.local`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcs(cfg.headline || event.name)}`,
      `DESCRIPTION:${escapeIcs(cfg.subheadline || event.description)}`,
      `LOCATION:${escapeIcs(event.venue)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${event.slug}.ics`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function scrollToSection(sectionId: string) {
    const el = document.getElementById(`sec-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className={`min-h-screen ${fontClass} text-[#141413]`}
    >
      {/* Compact Organizer Bar */}
      <header className="sticky top-0 z-20 border-b border-[#e4e4e0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {(event.logoUrl || event.organization.logoUrl) && (
              <img
                src={event.logoUrl || event.organization.logoUrl || ""}
                alt={event.organizerName}
                className="h-7 w-7 rounded border border-[#e4e4e0] object-cover"
              />
            )}
            <span className="truncate text-sm font-medium text-[#141413]">
              {event.organization.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="hidden items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] sm:inline-flex"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0d6e4f]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#6b6b66]" />
                  <span>Share</span>
                </>
              )}
            </button>

            <a
              href="#register-card"
              style={{ backgroundColor: accent }}
              className="rounded-md px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
            >
              Register
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Template Switch */}
        {cfg.template === "split" ? (
          <section className="grid gap-6 rounded-xl border border-[#e4e4e0] bg-white p-6 sm:grid-cols-2 sm:items-center sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{ color: accent, borderColor: accent }}
                  className="rounded border px-2 py-0.5 text-[11px] font-medium"
                >
                  {event.category}
                </span>
                <span className="rounded bg-[#f7f7f5] px-2 py-0.5 text-[11px] font-medium capitalize text-[#6b6b66]">
                  {event.mode}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                {cfg.headline || event.name}
              </h1>
              {cfg.subheadline && (
                <p className="mt-3 text-sm leading-relaxed text-[#6b6b66] sm:text-base">
                  {cfg.subheadline}
                </p>
              )}

              <div className="mt-5 space-y-2 text-xs text-[#141413]">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#6b6b66]" />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#6b6b66]" />
                  <span>
                    {event.startTime} – {event.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#6b6b66]" />
                  <span>{event.venue}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-[#fafaf8] px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#6b6b66]" />
                  Add to calendar
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-[#fafaf8] px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413] sm:hidden"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#0d6e4f]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#6b6b66]" />
                  )}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
            </div>

            <div>
              {heroImage ? (
                <img
                  src={heroImage}
                  alt={event.name}
                  className="aspect-[16/10] w-full rounded-lg border border-[#e4e4e0] object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] w-full flex-col justify-between rounded-lg border border-[#e4e4e0] bg-[#f7f7f5] p-5">
                  <span className="font-mono text-xs text-[#6b6b66]">
                    HOSTED BY {event.organizerName.toUpperCase()}
                  </span>
                  <div className="space-y-1.5">
                    {cfg.highlights.slice(0, 3).map((h, i) => (
                      <p key={i} className="text-xs font-medium text-[#141413]">
                        — {h}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        ) : (
          /* Editorial Template */
          <section className="space-y-6">
            {heroImage && (
              <div className="overflow-hidden rounded-xl border border-[#e4e4e0] bg-white">
                <img
                  src={heroImage}
                  alt={event.name}
                  className="max-h-[360px] w-full object-cover"
                />
              </div>
            )}

            <div
              className="rounded-xl border border-[#e4e4e0] bg-white p-6 sm:p-8"
              style={!heroImage ? { borderTop: `4px solid ${accent}` } : undefined}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    style={{ color: accent, borderColor: accent }}
                    className="rounded border px-2 py-0.5 text-[11px] font-medium"
                  >
                    {event.category}
                  </span>
                  <span className="rounded bg-[#f7f7f5] px-2 py-0.5 text-[11px] font-medium capitalize text-[#6b6b66]">
                    {event.mode}
                  </span>
                  <span className="font-mono text-[11px] text-[#6b6b66]">
                    Free registration
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-[#fafaf8] px-2.5 py-1 text-[11px] font-medium text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#6b6b66]" />
                  Add to calendar
                </button>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                    {cfg.headline || event.name}
                  </h1>
                  {cfg.subheadline && (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6b6b66] sm:text-base">
                      {cfg.subheadline}
                    </p>
                  )}
                </div>

                <div className="hidden shrink-0 flex-col items-center overflow-hidden rounded-lg border border-[#e4e4e0] bg-[#fafaf8] sm:flex">
                  <span
                    style={{ backgroundColor: accent }}
                    className="w-full px-3 py-1 text-center font-mono text-[10px] font-semibold uppercase text-white"
                  >
                    {new Date(event.eventDate).toLocaleDateString("en-IN", {
                      month: "short",
                    })}
                  </span>
                  <span className="px-3.5 py-1.5 font-mono text-xl font-bold text-[#141413]">
                    {String(new Date(event.eventDate).getDate()).padStart(
                      2,
                      "0"
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3 border-t border-[#f0f0ec] pt-5 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-[#6b6b66]" />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#6b6b66]" />
                  <span>
                    {event.startTime} – {event.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#6b6b66]" />
                  <span className="truncate">{event.venue}</span>
                </div>
              </div>

              {cfg.highlights.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {cfg.highlights
                    .filter((h) => h.trim().length > 0)
                    .map((h, i) => (
                      <span
                        key={i}
                        className="rounded-md border border-[#e4e4e0] bg-[#f7f7f5] px-2.5 py-1 text-xs text-[#141413]"
                      >
                        {h}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section Quick-Jump Pills */}
        {enabledSections.length > 1 && (
          <nav
            aria-label="Event sections"
            className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {enabledSections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="shrink-0 rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs font-medium text-[#6b6b66] transition-colors hover:border-[#141413] hover:text-[#141413]"
              >
                {sec.title}
              </button>
            ))}
          </nav>
        )}

        {/* Content + Sticky Registration Grid */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {event.promoVideoUrl && (
              <div className="rounded-lg border border-[#e4e4e0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
                    <Video className="h-4 w-4 text-[#6b6b66]" />
                    <span>Event preview video</span>
                  </div>
                  <a
                    href={event.promoVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs underline"
                    style={{ color: accent }}
                  >
                    Watch link
                  </a>
                </div>
              </div>
            )}

            {enabledSections.map((section) => (
              <SectionBlock
                key={section.id}
                section={section}
                accent={accent}
                event={event}
              />
            ))}

            {event.galleryUrls.length > 0 && (
              <section className="rounded-lg border border-[#e4e4e0] bg-white p-6">
                <h2 className="text-base font-semibold text-[#141413]">
                  Gallery
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {event.galleryUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Event image ${idx + 1}`}
                      className="aspect-video w-full rounded border border-[#e4e4e0] object-cover"
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-20">
              <PublicRegistrationWidget
                slug={event.slug}
                eventName={event.name}
                eventDate={event.eventDate}
                startTime={event.startTime}
                endTime={event.endTime}
                venue={event.venue}
                accentColor={accent}
                ticketCategories={event.ticketCategories}
                formFields={event.formFields}
                isRegistrationOpen={event.isRegistrationOpen}
                closedReason={event.closedReason}
                overallRemaining={event.overallRemaining}
                isPreview={isPreview}
              />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function SectionBlock({
  section,
  accent,
  event,
}: {
  section: LandingSection;
  accent: string;
  event: PublicEventData;
}) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [expandedScheduleIdx, setExpandedScheduleIdx] = useState<number | null>(
    0
  );

  return (
    <section
      id={`sec-${section.id}`}
      className="scroll-mt-20 rounded-lg border border-[#e4e4e0] bg-white p-6"
    >
      <h2 className="text-base font-semibold text-[#141413]">
        {section.title}
      </h2>

      {section.type === "about" && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#42423e]">
          {section.data.content || event.description}
        </p>
      )}

      {section.type === "schedule" && (
        <div className="mt-4 divide-y divide-[#f0f0ec]">
          {((section.data.items as ScheduleItem[]) || []).map((item, idx) => {
            const isOpen = expandedScheduleIdx === idx;
            const hasDesc = Boolean(item.description?.trim());
            return (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedScheduleIdx(isOpen ? null : idx)
                  }
                  className="flex w-full items-start justify-between gap-3 text-left group"
                >
                  <div className="flex gap-4 min-w-0">
                    <span
                      style={{ color: accent }}
                      className="w-24 shrink-0 font-mono text-xs font-medium pt-0.5"
                    >
                      {item.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#141413] group-hover:underline">
                        {item.title}
                      </p>
                      {item.speaker && (
                        <p className="text-xs text-[#6b6b66]">{item.speaker}</p>
                      )}
                      {hasDesc && isOpen && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6b6b66]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  {hasDesc && (
                    <ChevronDown
                      className={`mt-0.5 h-4 w-4 shrink-0 text-[#9a9a94] transition-transform ${
                        isOpen ? "rotate-180 text-[#141413]" : ""
                      }`}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {section.type === "speakers" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {((section.data.items as SpeakerItem[]) || []).map((sp, idx) => (
            <div
              key={idx}
              className="rounded-md border border-[#e4e4e0] bg-[#fafaf8] p-4 transition-colors hover:border-[#d0d0c9]"
            >
              <div className="flex items-start gap-3">
                {sp.photoUrl ? (
                  <img
                    src={sp.photoUrl}
                    alt={sp.name}
                    className="h-10 w-10 shrink-0 rounded-full border border-[#e4e4e0] object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e4e4e0] bg-white text-xs font-semibold text-[#141413]">
                    {sp.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#141413]">
                    {sp.name}
                  </p>
                  <p className="text-xs leading-snug text-[#6b6b66]">
                    {sp.role}
                  </p>
                </div>
              </div>
              {sp.bio && (
                <p className="mt-2.5 text-xs leading-relaxed text-[#6b6b66]">
                  {sp.bio}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {section.type === "sponsors" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {((section.data.items as SponsorItem[]) || []).map((sp, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-md border border-[#e4e4e0] p-3.5 transition-colors hover:border-[#d0d0c9]"
            >
              <div className="flex min-w-0 items-center gap-3">
                {sp.logoUrl && (
                  <img
                    src={sp.logoUrl}
                    alt={sp.name}
                    className="h-8 w-8 rounded object-contain"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#141413]">
                    {sp.name}
                  </p>
                  <p className="text-[11px] text-[#6b6b66]">{sp.tier}</p>
                </div>
              </div>
              {sp.website && (
                <a
                  href={sp.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#6b6b66] hover:text-[#141413]"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {section.type === "venue" && (
        <div className="mt-3 space-y-2 text-sm text-[#42423e]">
          <p className="font-medium text-[#141413]">{event.venue}</p>
          {section.data.addressNote && (
            <p className="text-xs text-[#6b6b66]">{section.data.addressNote}</p>
          )}
          {section.data.mapHint && (
            <p className="rounded bg-[#f7f7f5] px-3 py-2 text-xs text-[#6b6b66]">
              {section.data.mapHint}
            </p>
          )}
        </div>
      )}

      {section.type === "faqs" && (
        <div className="mt-4 divide-y divide-[#f0f0ec]">
          {((section.data.items as FaqItem[]) || []).map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <span className="text-sm font-medium text-[#141413]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6b6b66] transition-transform ${
                      isOpen ? "rotate-180 text-[#141413]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-[#6b6b66]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {section.type === "contact" && (
        <div className="mt-3 space-y-2 text-xs text-[#6b6b66]">
          <div className="flex items-center gap-2 text-[#141413]">
            <Mail className="h-3.5 w-3.5 text-[#6b6b66]" />
            <span>{section.data.email || event.contactEmail}</span>
          </div>
          <div className="flex items-center gap-2 text-[#141413]">
            <Phone className="h-3.5 w-3.5 text-[#6b6b66]" />
            <span>{section.data.phone || event.contactPhone}</span>
          </div>
          {section.data.note && <p className="pt-1">{section.data.note}</p>}
        </div>
      )}
    </section>
  );
}

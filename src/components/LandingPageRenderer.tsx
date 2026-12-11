import { Calendar, Clock, Globe, Mail, MapPin, Phone, Video } from "lucide-react";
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

export function LandingPageRenderer({
  event,
  isPreview = false,
}: LandingPageRendererProps) {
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

  return (
    <div style={{ backgroundColor: bgColor }} className={`min-h-screen ${fontClass} text-[#141413]`}>
      {/* Compact Organizer Bar */}
      <header className="border-b border-[#e4e4e0] bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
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

          <a
            href="#register-card"
            style={{ backgroundColor: accent }}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
          >
            Register
          </a>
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

            <div className="rounded-xl border border-[#e4e4e0] bg-white p-6 sm:p-8">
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

              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                {cfg.headline || event.name}
              </h1>
              {cfg.subheadline && (
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#6b6b66] sm:text-base">
                  {cfg.subheadline}
                </p>
              )}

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

        {/* Content + Sticky Registration Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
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
  return (
    <section className="rounded-lg border border-[#e4e4e0] bg-white p-6">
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
          {((section.data.items as ScheduleItem[]) || []).map((item, idx) => (
            <div key={idx} className="flex gap-4 py-3 first:pt-0 last:pb-0">
              <span
                style={{ color: accent }}
                className="w-24 shrink-0 font-mono text-xs font-medium"
              >
                {item.time}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#141413]">
                  {item.title}
                </p>
                {item.speaker && (
                  <p className="text-xs text-[#6b6b66]">{item.speaker}</p>
                )}
                {item.description && (
                  <p className="mt-1 text-xs text-[#6b6b66]">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {section.type === "speakers" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {((section.data.items as SpeakerItem[]) || []).map((sp, idx) => (
            <div
              key={idx}
              className="rounded-md border border-[#e4e4e0] bg-[#fafaf8] p-4"
            >
              <div className="flex items-center gap-3">
                {sp.photoUrl ? (
                  <img
                    src={sp.photoUrl}
                    alt={sp.name}
                    className="h-10 w-10 rounded-full border border-[#e4e4e0] object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e4e4e0] bg-white text-xs font-semibold text-[#141413]">
                    {sp.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#141413]">
                    {sp.name}
                  </p>
                  <p className="truncate text-xs text-[#6b6b66]">{sp.role}</p>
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
              className="flex items-center justify-between gap-3 rounded-md border border-[#e4e4e0] p-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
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
          {((section.data.items as FaqItem[]) || []).map((faq, idx) => (
            <div key={idx} className="py-3 first:pt-0 last:pb-0">
              <p className="text-sm font-medium text-[#141413]">
                {faq.question}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6b6b66]">
                {faq.answer}
              </p>
            </div>
          ))}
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

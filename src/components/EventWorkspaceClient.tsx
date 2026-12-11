"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AttendeeDashboard } from "@/components/AttendeeDashboard";
import { EventSettingsTab } from "@/components/EventSettingsTab";
import { FormBuilder } from "@/components/FormBuilder";
import { LandingPageBuilder } from "@/components/LandingPageBuilder";
import { TicketManager } from "@/components/TicketManager";
import { PublicEventData } from "@/lib/public-event";
import { FormFieldDTO, LandingConfig } from "@/lib/types";

interface EventWorkspaceData {
  event: {
    id: string;
    slug: string;
    name: string;
    description: string;
    category: string;
    eventDate: string;
    startTime: string;
    endTime: string;
    mode: string;
    venue: string;
    organizerName: string;
    contactEmail: string;
    contactPhone: string;
    bannerUrl: string | null;
    logoUrl: string | null;
    promoVideoUrl: string | null;
    galleryUrls: string[];
    status: string;
    isTakedown: boolean;
    takedownReason: string | null;
    maxRegistrations: number | null;
    regStartDate: string | null;
    regEndDate: string | null;
    landingConfig: LandingConfig;
    ticketCategories: Array<{
      id: string;
      name: string;
      description: string | null;
      quantity: number;
      _count: { registrations: number };
    }>;
    formFields: FormFieldDTO[];
    registrations: Array<{
      id: string;
      registrationCode: string;
      participantName: string;
      participantEmail: string;
      participantPhone: string | null;
      responses: string;
      emailSent: boolean;
      createdAt: string;
      ticketCategory: { id: string; name: string };
    }>;
  };
  registrationsOverTime: Array<{ date: string; count: number }>;
}

type WorkspaceTab =
  | "builder"
  | "form"
  | "tickets"
  | "attendees"
  | "settings";

export function EventWorkspaceClient({
  eventId,
  orgName,
}: {
  eventId: string;
  orgName: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as WorkspaceTab) || "builder";

  const [tab, setTab] = useState<WorkspaceTab>(initialTab);
  const [data, setData] = useState<EventWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadEvent = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setData(null);
        return;
      }
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }, [eventId, router]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  async function updateStatus(
    nextStatus: "draft" | "published" | "closed" | "cancelled"
  ) {
    setStatusLoading(true);
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await loadEvent();
      }
    } finally {
      setStatusLoading(false);
    }
  }

  function copyPublicUrl(slug: string) {
    const url = `${window.location.origin}/event/${slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-[#e4e4e0] bg-white p-10 text-center text-xs text-[#6b6b66]">
          Loading event workspace...
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-[#e4e4e0] bg-white p-10 text-center">
          <p className="text-sm font-medium text-[#141413]">Event not found</p>
          <Link
            href="/dashboard"
            className="mt-3 inline-block text-xs text-[#0d6e4f] underline"
          >
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  const ev = data.event;

  const previewBaseEvent: PublicEventData = {
    id: ev.id,
    slug: ev.slug,
    name: ev.name,
    description: ev.description,
    category: ev.category,
    eventDate: ev.eventDate,
    startTime: ev.startTime,
    endTime: ev.endTime,
    mode: ev.mode,
    venue: ev.venue,
    organizerName: ev.organizerName,
    contactEmail: ev.contactEmail,
    contactPhone: ev.contactPhone,
    bannerUrl: ev.bannerUrl,
    logoUrl: ev.logoUrl,
    promoVideoUrl: ev.promoVideoUrl,
    galleryUrls: ev.galleryUrls,
    status: ev.status,
    maxRegistrations: ev.maxRegistrations,
    regStartDate: ev.regStartDate,
    regEndDate: ev.regEndDate,
    totalRegistrations: ev.registrations.length,
    overallRemaining:
      (ev.maxRegistrations ??
        ev.ticketCategories.reduce((s, t) => s + t.quantity, 0)) -
      ev.registrations.length,
    isRegistrationOpen: ev.status === "published",
    closedReason: null,
    organization: {
      name: orgName,
      logoUrl: ev.logoUrl,
      description: "",
    },
    landingConfig: ev.landingConfig,
    ticketCategories: ev.ticketCategories.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      quantity: t.quantity,
      registeredCount: t._count.registrations,
      remaining: Math.max(0, t.quantity - t._count.registrations),
    })),
    formFields: ev.formFields,
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      {/* Top Breadcrumb + Publish Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#e4e4e0] pb-5 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#6b6b66] hover:text-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#141413]">
              {ev.name}
            </h1>
            <span className="rounded border border-[#e4e4e0] bg-white px-2 py-0.5 font-mono text-[11px] capitalize text-[#141413]">
              {ev.isTakedown ? "Taken down" : ev.status}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#6b6b66]">
            <span>/event/{ev.slug}</span>
            <button
              type="button"
              onClick={() => copyPublicUrl(ev.slug)}
              className="inline-flex items-center gap-1 text-[#141413] hover:underline"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#0d6e4f]" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy link
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ev.status === "published" && !ev.isTakedown && (
            <Link
              href={`/event/${ev.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View live page
            </Link>
          )}

          {ev.status !== "published" ? (
            <button
              type="button"
              disabled={statusLoading}
              onClick={() => updateStatus("published")}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0d6e4f] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0a583f] disabled:opacity-60"
            >
              <Globe className="h-3.5 w-3.5" />
              Publish event
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={statusLoading}
                onClick={() => updateStatus("closed")}
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
              >
                <Lock className="h-3.5 w-3.5" />
                Close registrations
              </button>
              <button
                type="button"
                disabled={statusLoading}
                onClick={() => updateStatus("draft")}
                className="rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs font-medium text-[#6b6b66] hover:text-[#141413]"
              >
                Unpublish
              </button>
            </>
          )}

          {ev.status !== "cancelled" && (
            <button
              type="button"
              disabled={statusLoading}
              onClick={() => updateStatus("cancelled")}
              className="rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Cancel event
            </button>
          )}
        </div>
      </div>

      {ev.isTakedown && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          This event was taken down by a platform administrator:{" "}
          {ev.takedownReason || "Policy violation"}
        </div>
      )}

      {/* Workspace Tabs */}
      <nav className="mt-4 flex flex-wrap gap-1 border-b border-[#e4e4e0] pb-3">
        {(
          [
            ["builder", "Landing page builder"],
            ["form", `Registration form (${ev.formFields.length})`],
            ["tickets", `Tickets & capacity (${ev.ticketCategories.length})`],
            ["attendees", `Participants (${ev.registrations.length})`],
            ["settings", "Settings"],
          ] as [WorkspaceTab, string][]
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
      </nav>

      <div className="mt-6">
        {tab === "builder" && (
          <LandingPageBuilder
            eventId={ev.id}
            previewBaseEvent={previewBaseEvent}
            initialConfig={ev.landingConfig}
            onSaved={() => loadEvent()}
          />
        )}

        {tab === "form" && (
          <FormBuilder
            eventId={ev.id}
            initialFields={ev.formFields}
            onSaved={() => loadEvent()}
          />
        )}

        {tab === "tickets" && (
          <TicketManager
            eventId={ev.id}
            initialCategories={ev.ticketCategories.map((t) => ({
              id: t.id,
              name: t.name,
              description: t.description || "",
              quantity: t.quantity,
              registeredCount: t._count.registrations,
            }))}
            initialMaxRegistrations={ev.maxRegistrations}
            initialRegStartDate={ev.regStartDate}
            initialRegEndDate={ev.regEndDate}
            onSaved={() => loadEvent()}
          />
        )}

        {tab === "attendees" && (
          <AttendeeDashboard
            eventId={ev.id}
            maxRegistrations={ev.maxRegistrations}
            ticketStats={ev.ticketCategories.map((t) => ({
              id: t.id,
              name: t.name,
              quantity: t.quantity,
              registeredCount: t._count.registrations,
            }))}
            registrations={ev.registrations}
            formFields={ev.formFields}
            registrationsOverTime={data.registrationsOverTime}
          />
        )}

        {tab === "settings" && (
          <EventSettingsTab event={ev} onSaved={() => loadEvent()} />
        )}
      </div>
    </main>
  );
}

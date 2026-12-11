"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { FileUploadField } from "@/components/FileUploadField";

const CATEGORIES = [
  "Conference",
  "Workshop",
  "Hackathon",
  "Meetup",
  "Webinar",
  "Cultural",
  "Other",
];

export default function NewEventPage() {
  const router = useRouter();
  const [org, setOrg] = useState<{
    name: string;
    email: string;
    phone: string;
    logoUrl?: string | null;
  } | null>(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    category: "Conference",
    description: "",
    eventDate: "",
    startTime: "10:00",
    endTime: "17:00",
    mode: "offline" as "offline" | "online" | "hybrid",
    venue: "",
    organizerName: "",
    contactEmail: "",
    contactPhone: "",
    bannerUrl: "",
    logoUrl: "",
    promoVideoUrl: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.organization) {
          setOrg(data.organization);
          setForm((prev) => ({
            ...prev,
            organizerName: prev.organizerName || data.organization.name,
            contactEmail: prev.contactEmail || data.organization.email,
            contactPhone: prev.contactPhone || data.organization.phone,
          }));
        }
      });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create event");
        return;
      }
      router.push(`/events/${data.event.id}?tab=builder`);
    } catch {
      setError("Network error while creating event");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav orgName={org?.name} orgLogoUrl={org?.logoUrl} />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6b6b66] hover:text-[#141413]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>

        <div className="mt-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[#141413]">
            Create event
          </h1>
          <p className="mt-1 text-xs text-[#6b6b66]">
            Set up core event details first. Next, you&apos;ll customize the
            landing page, form fields, and ticket capacity.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Basic details */}
          <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-[#141413]">
              Event details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#141413]">
                  Event name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="TechFest Summit 2027"
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm focus:border-[#141413] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Custom URL slug (optional)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="techfest-2027"
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 font-mono text-xs focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#141413]">
                  Description *
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What is this event about, who is it for, and what should attendees expect?"
                  className="mt-1 w-full rounded-md border border-[#e4e4e0] p-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Schedule & Venue */}
          <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-[#141413]">
              Date, time & location
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) =>
                    setForm({ ...form, eventDate: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Start time *
                </label>
                <input
                  type="time"
                  required
                  value={form.startTime}
                  onChange={(e) =>
                    setForm({ ...form, startTime: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  End time *
                </label>
                <input
                  type="time"
                  required
                  value={form.endTime}
                  onChange={(e) =>
                    setForm({ ...form, endTime: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Format *
                </label>
                <select
                  value={form.mode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mode: e.target.value as "offline" | "online" | "hybrid",
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm focus:border-[#141413] focus:outline-none"
                >
                  <option value="offline">In-person (Offline)</option>
                  <option value="online">Online</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#141413]">
                  {form.mode === "online"
                    ? "Meeting platform or stream details *"
                    : "Venue address *"}
                </label>
                <input
                  type="text"
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder={
                    form.mode === "online"
                      ? "Zoom / Google Meet (link sent after registration)"
                      : "Auditorium B, Innovation Park, Bengaluru"
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Organizer & Media */}
          <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-[#141413]">
              Organizer & media
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Organizer name *
                </label>
                <input
                  type="text"
                  required
                  value={form.organizerName}
                  onChange={(e) =>
                    setForm({ ...form, organizerName: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Contact email *
                </label>
                <input
                  type="email"
                  required
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm({ ...form, contactEmail: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Contact phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FileUploadField
                label="Event banner image"
                value={form.bannerUrl}
                onChange={(url) => setForm({ ...form, bannerUrl: url })}
              />
              <FileUploadField
                label="Event logo"
                value={form.logoUrl}
                onChange={(url) => setForm({ ...form, logoUrl: url })}
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-[#141413]">
                Promotional video link (optional)
              </label>
              <input
                type="url"
                value={form.promoVideoUrl}
                onChange={(e) =>
                  setForm({ ...form, promoVideoUrl: e.target.value })
                }
                placeholder="https://youtube.com/watch?v=..."
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm focus:border-[#141413] focus:outline-none"
              />
            </div>
          </section>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/dashboard"
              className="rounded-md border border-[#e4e4e0] bg-white px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#f2f2ee]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-[#141413] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2a28] disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create & open builder"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

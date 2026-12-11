"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileUploadField } from "@/components/FileUploadField";

interface EventSettingsTabProps {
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
  };
  onSaved: () => void;
}

export function EventSettingsTab({ event, onSaved }: EventSettingsTabProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: event.name,
    slug: event.slug,
    category: event.category,
    description: event.description,
    eventDate: event.eventDate.slice(0, 10),
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
    venue: event.venue,
    organizerName: event.organizerName,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    bannerUrl: event.bannerUrl || "",
    logoUrl: event.logoUrl || "",
    promoVideoUrl: event.promoVideoUrl || "",
    galleryUrls: event.galleryUrls || [],
  });

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          bannerUrl: form.bannerUrl || null,
          logoUrl: form.logoUrl || null,
          promoVideoUrl: form.promoVideoUrl || null,
          galleryUrls: form.galleryUrls.filter((u) => u.trim().length > 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update event");
        return;
      }
      setMessage("Event details updated.");
      onSaved();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        "Delete this event and all its registrations permanently? This cannot be undone."
      )
    ) {
      return;
    }
    setDeleting(true);
    const res = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setDeleting(false);
      setError("Failed to delete event.");
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between rounded-lg border border-[#e4e4e0] bg-white px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[#141413]">
            Event settings & media
          </h2>
          <p className="text-[11px] text-[#6b6b66]">
            Update core information, public URL slug, or media assets.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a28] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#141413]">
              Event name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Public URL slug *
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Category *
            </label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#141413]">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#e4e4e0] p-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Event date *
            </label>
            <input
              type="date"
              required
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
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
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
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
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Format
            </label>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm"
            >
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#141413]">
              Venue / Link *
            </label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Organizer *
            </label>
            <input
              type="text"
              required
              value={form.organizerName}
              onChange={(e) =>
                setForm({ ...form, organizerName: e.target.value })
              }
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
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
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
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
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
          Media & bonus gallery
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <FileUploadField
            label="Event banner"
            value={form.bannerUrl}
            onChange={(url) => setForm({ ...form, bannerUrl: url })}
          />
          <FileUploadField
            label="Event logo"
            value={form.logoUrl}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#141413]">
            Promotional video URL
          </label>
          <input
            type="url"
            value={form.promoVideoUrl}
            onChange={(e) =>
              setForm({ ...form, promoVideoUrl: e.target.value })
            }
            placeholder="https://youtube.com/watch?v=..."
            className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#141413]">
              Additional gallery images
            </label>
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, galleryUrls: [...form.galleryUrls, ""] })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6e4f]"
            >
              <Plus className="h-3.5 w-3.5" /> Add image
            </button>
          </div>
          {form.galleryUrls.map((url, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <div className="flex-1">
                <FileUploadField
                  label={`Gallery image #${idx + 1}`}
                  value={url}
                  onChange={(nextUrl) => {
                    const next = [...form.galleryUrls];
                    next[idx] = nextUrl;
                    setForm({ ...form, galleryUrls: next });
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    galleryUrls: form.galleryUrls.filter((_, i) => i !== idx),
                  })
                }
                className="mt-6 p-2 text-[#6b6b66] hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-red-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-red-700">Delete event</h3>
            <p className="text-xs text-[#6b6b66]">
              Permanently deletes this event, landing page, form, and all
              registrations.
            </p>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            {deleting ? "Deleting..." : "Delete event"}
          </button>
        </div>
      </section>
    </form>
  );
}

"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";

interface TicketItem {
  id?: string;
  name: string;
  description: string;
  quantity: number;
  registeredCount?: number;
}

interface TicketManagerProps {
  eventId: string;
  initialCategories: TicketItem[];
  initialMaxRegistrations: number | null;
  initialRegStartDate: string | null;
  initialRegEndDate: string | null;
  onSaved: () => void;
}

function toInputDateTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TicketManager({
  eventId,
  initialCategories,
  initialMaxRegistrations,
  initialRegStartDate,
  initialRegEndDate,
  onSaved,
}: TicketManagerProps) {
  const [categories, setCategories] = useState<TicketItem[]>(initialCategories);
  const [maxRegistrations, setMaxRegistrations] = useState<string>(
    initialMaxRegistrations !== null ? String(initialMaxRegistrations) : ""
  );
  const [regStartDate, setRegStartDate] = useState<string>(
    toInputDateTime(initialRegStartDate)
  );
  const [regEndDate, setRegEndDate] = useState<string>(
    toInputDateTime(initialRegEndDate)
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function addCategory() {
    setCategories((prev) => [
      ...prev,
      { name: "VIP Pass", description: "", quantity: 50, registeredCount: 0 },
    ]);
  }

  function updateCategory(idx: number, patch: Partial<TicketItem>) {
    setCategories((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...patch } : c))
    );
  }

  function removeCategory(idx: number) {
    setCategories((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch(`/api/events/${eventId}/tickets`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maxRegistrations: maxRegistrations
            ? Number(maxRegistrations)
            : null,
          regStartDate: regStartDate ? new Date(regStartDate).toISOString() : null,
          regEndDate: regEndDate ? new Date(regEndDate).toISOString() : null,
          categories: categories.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            quantity: Number(c.quantity),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save ticket categories");
        return;
      }
      setCategories(
        data.ticketCategories.map(
          (c: {
            id: string;
            name: string;
            description: string | null;
            quantity: number;
            _count?: { registrations: number };
          }) => ({
            id: c.id,
            name: c.name,
            description: c.description || "",
            quantity: c.quantity,
            registeredCount: c._count?.registrations || 0,
          })
        )
      );
      setMessage("Ticket categories and registration limits saved.");
      onSaved();
    } catch {
      setError("Network error while saving tickets.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between rounded-lg border border-[#e4e4e0] bg-white px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[#141413]">
            Ticket categories & registration window
          </h2>
          <p className="text-[11px] text-[#6b6b66]">
            All tickets are free. Registration closes automatically when seats
            fill or the end date passes.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a28] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save tickets"}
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

      {/* Window & Overall Cap */}
      <section className="rounded-lg border border-[#e4e4e0] bg-white p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
          Capacity & dates
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Overall event cap (optional)
            </label>
            <input
              type="number"
              min={1}
              value={maxRegistrations}
              onChange={(e) => setMaxRegistrations(e.target.value)}
              placeholder="Leave blank for sum of tiers"
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Registration opens
            </label>
            <input
              type="datetime-local"
              value={regStartDate}
              onChange={(e) => setRegStartDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Registration closes
            </label>
            <input
              type="datetime-local"
              value={regEndDate}
              onChange={(e) => setRegEndDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="rounded-lg border border-[#e4e4e0] bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
            Ticket tiers ({categories.length})
          </h3>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1 rounded border border-[#e4e4e0] px-2.5 py-1 text-xs font-medium text-[#141413] hover:bg-[#f7f7f5]"
          >
            <Plus className="h-3.5 w-3.5" /> Add category
          </button>
        </div>

        <div className="space-y-3">
          {categories.map((cat, idx) => {
            const used = cat.registeredCount || 0;
            return (
              <div
                key={cat.id || idx}
                className="rounded-md border border-[#e4e4e0] bg-[#fafaf8] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#6b6b66] tabular-nums">
                    {used} registered
                  </span>
                  <button
                    type="button"
                    disabled={categories.length <= 1 || used > 0}
                    onClick={() => removeCategory(idx)}
                    title={
                      used > 0
                        ? "Cannot remove category with existing registrations"
                        : "Remove category"
                    }
                    className="p-1 text-[#6b6b66] hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#141413]">
                      Category name *
                    </label>
                    <input
                      type="text"
                      required
                      value={cat.name}
                      onChange={(e) =>
                        updateCategory(idx, { name: e.target.value })
                      }
                      placeholder="General / Student Pass / VIP"
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-white px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#141413]">
                      Seat quantity *
                    </label>
                    <input
                      type="number"
                      required
                      min={Math.max(1, used)}
                      value={cat.quantity}
                      onChange={(e) =>
                        updateCategory(idx, {
                          quantity: Number(e.target.value),
                        })
                      }
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-white px-2.5 text-xs tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#141413]">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={cat.description}
                    onChange={(e) =>
                      updateCategory(idx, { description: e.target.value })
                    }
                    placeholder="Who should choose this ticket?"
                    className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </form>
  );
}

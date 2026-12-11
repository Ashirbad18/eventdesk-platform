"use client";

import { Download, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { FormFieldDTO } from "@/lib/types";

interface RegistrationRow {
  id: string;
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  participantPhone: string | null;
  responses: string;
  emailSent: boolean;
  createdAt: string;
  ticketCategory: { id: string; name: string };
}

interface TicketStat {
  id: string;
  name: string;
  quantity: number;
  registeredCount: number;
}

interface AttendeeDashboardProps {
  eventId: string;
  maxRegistrations: number | null;
  ticketStats: TicketStat[];
  registrations: RegistrationRow[];
  formFields: FormFieldDTO[];
  registrationsOverTime: Array<{ date: string; count: number }>;
}

export function AttendeeDashboard({
  eventId,
  maxRegistrations,
  ticketStats,
  registrations,
  formFields,
  registrationsOverTime,
}: AttendeeDashboardProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<RegistrationRow | null>(null);

  const totalRegistered = registrations.length;
  const totalCapacity =
    maxRegistrations ??
    ticketStats.reduce((sum, t) => sum + t.quantity, 0);
  const seatsRemaining = Math.max(0, totalCapacity - totalRegistered);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((reg) => {
      if (categoryFilter && reg.ticketCategory.id !== categoryFilter) {
        return false;
      }
      if (dateFilter) {
        const day = reg.createdAt.slice(0, 10);
        if (day !== dateFilter) return false;
      }
      if (q) {
        const hay = `${reg.participantName} ${reg.participantEmail} ${
          reg.participantPhone || ""
        } ${reg.registrationCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [registrations, search, categoryFilter, dateFilter]);

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (categoryFilter) params.set("categoryId", categoryFilter);
    if (dateFilter) params.set("date", dateFilter);
    if (search.trim()) params.set("q", search.trim());
    const qs = params.toString();
    return `/api/events/${eventId}/registrations/export${qs ? `?${qs}` : ""}`;
  }, [eventId, categoryFilter, dateFilter, search]);

  const maxTrend = Math.max(
    1,
    ...registrationsOverTime.map((d) => d.count)
  );

  return (
    <div className="space-y-6">
      {/* Per-event Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">
            Total registrations
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {totalRegistered}
          </p>
        </div>
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">Seats remaining</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#0d6e4f] tabular-nums">
            {seatsRemaining}
          </p>
        </div>
        <div className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#6b6b66]">Total capacity</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {totalCapacity}
          </p>
        </div>
      </div>

      {/* Category breakdown & Over-time chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#e4e4e0] bg-white p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
            By ticket category
          </h3>
          <div className="mt-4 space-y-3">
            {ticketStats.map((t) => {
              const pct =
                t.quantity > 0
                  ? Math.min(100, Math.round((t.registeredCount / t.quantity) * 100))
                  : 0;
              return (
                <div key={t.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141413]">{t.name}</span>
                    <span className="font-mono text-[#6b6b66] tabular-nums">
                      {t.registeredCount} / {t.quantity} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f0f0ec]">
                    <div
                      className="h-full rounded-full bg-[#0d6e4f]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-[#e4e4e0] bg-white p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
            Registrations over time
          </h3>
          {registrationsOverTime.length === 0 ? (
            <p className="mt-6 text-xs text-[#6b6b66]">
              Registration timeline will appear once participants sign up.
            </p>
          ) : (
            <div className="mt-5 flex h-28 items-end gap-2">
              {registrationsOverTime.map((pt) => {
                const heightPct = Math.max(
                  12,
                  Math.round((pt.count / maxTrend) * 100)
                );
                return (
                  <div
                    key={pt.date}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="font-mono text-[10px] text-[#141413] tabular-nums">
                      {pt.count}
                    </span>
                    <div className="flex h-20 w-full items-end">
                      <div
                        className="w-full rounded-t bg-[#141413]"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[#6b6b66]">
                      {pt.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Filters & Export */}
      <section className="rounded-lg border border-[#e4e4e0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e0] p-4">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#6b6b66]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone, ID..."
                className="h-8 w-full rounded-md border border-[#e4e4e0] pl-8 pr-3 text-xs focus:border-[#141413] focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 rounded-md border border-[#e4e4e0] bg-white px-2.5 text-xs"
            >
              <option value="">All ticket categories</option>
              {ticketStats.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-8 rounded-md border border-[#e4e4e0] bg-white px-2.5 text-xs"
            />

            {(search || categoryFilter || dateFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("");
                  setDateFilter("");
                }}
                className="text-xs text-[#6b6b66] hover:text-[#141413]"
              >
                Clear
              </button>
            )}
          </div>

          <a
            href={exportUrl}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#141413] px-3 text-xs font-medium text-white hover:bg-[#2a2a28]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filtered.length})
          </a>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#6b6b66]">
              No matching participants found.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e4e4e0] bg-[#fafaf8] text-[11px] font-medium text-[#6b6b66]">
                <tr>
                  <th className="px-4 py-2.5">Registration ID</th>
                  <th className="px-4 py-2.5">Participant</th>
                  <th className="px-4 py-2.5">Phone</th>
                  <th className="px-4 py-2.5">Ticket</th>
                  <th className="px-4 py-2.5">Registered</th>
                  <th className="px-4 py-2.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0ec]">
                {filtered.map((reg) => (
                  <tr
                    key={reg.id}
                    className="hover:bg-[#fafaf8] cursor-pointer"
                    onClick={() => setSelected(reg)}
                  >
                    <td className="px-4 py-3 font-mono text-[11px] font-medium text-[#141413]">
                      {reg.registrationCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#141413]">
                        {reg.participantName}
                      </p>
                      <p className="text-[11px] text-[#6b6b66]">
                        {reg.participantEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#6b6b66]">
                      {reg.participantPhone || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#f2f2ee] px-2 py-0.5 text-[11px] font-medium text-[#141413]">
                        {reg.ticketCategory.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#6b6b66]">
                      {new Date(reg.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(reg);
                        }}
                        className="font-medium text-[#0d6e4f] hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Participant Full Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#e4e4e0] bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#f0f0ec] pb-3">
              <div>
                <p className="font-mono text-[11px] text-[#6b6b66]">
                  {selected.registrationCode}
                </p>
                <h3 className="mt-0.5 text-base font-semibold text-[#141413]">
                  {selected.participantName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-[#6b6b66] hover:text-[#141413]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-[#f7f7f5] pb-2">
                <span className="text-[#6b6b66]">Ticket category</span>
                <span className="font-medium text-[#141413]">
                  {selected.ticketCategory.name}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#f7f7f5] pb-2">
                <span className="text-[#6b6b66]">Submitted at</span>
                <span className="font-mono text-[#141413]">
                  {new Date(selected.createdAt).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b66]">
                  Submitted form answers
                </p>
                <div className="mt-2 space-y-2">
                  <SubmittedAnswers
                    responsesJson={selected.responses}
                    formFields={formFields}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SubmittedAnswers({
  responsesJson,
  formFields,
}: {
  responsesJson: string;
  formFields: FormFieldDTO[];
}) {
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(responsesJson);
  } catch {
    parsed = {};
  }

  const labelMap = new Map(formFields.map((f) => [f.fieldKey, f.label]));
  const entries = Object.entries(parsed);

  if (entries.length === 0) {
    return <p className="text-xs text-[#6b6b66]">No field data recorded.</p>;
  }

  return (
    <>
      {entries.map(([key, val]) => (
        <div
          key={key}
          className="rounded border border-[#e4e4e0] bg-[#fafaf8] px-3 py-2"
        >
          <p className="text-[11px] text-[#6b6b66]">
            {labelMap.get(key) || key}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[#141413] break-words">
            {Array.isArray(val) ? val.join(", ") : String(val || "—")}
          </p>
        </div>
      ))}
    </>
  );
}

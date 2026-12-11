"use client";

import { ExternalLink, LogOut, Shield } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface AdminOverview {
  admin: { id: string; name: string; email: string };
  stats: {
    totalOrganizations: number;
    totalEvents: number;
    totalRegistrations: number;
    publishedEvents: number;
  };
  organizations: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    isActive: boolean;
    createdAt: string;
    _count: { events: number };
  }>;
  events: Array<{
    id: string;
    slug: string;
    name: string;
    status: string;
    isTakedown: boolean;
    takedownReason: string | null;
    eventDate: string;
    organization: { id: string; name: string; email: string };
    _count: { registrations: number };
  }>;
}

export default function AdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        setData(await res.json());
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Login failed");
        return;
      }
      await loadOverview();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout?scope=admin", { method: "POST" });
    setData(null);
  }

  async function toggleOrgActive(id: string, current: boolean) {
    await fetch(`/api/admin/organizations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !current }),
    });
    await loadOverview();
  }

  async function toggleEventTakedown(id: string, current: boolean) {
    const reason = !current
      ? window.prompt("Reason for taking down this event:", "Inappropriate or reported content")
      : null;
    if (!current && reason === null) return;

    await fetch(`/api/admin/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTakedown: !current, takedownReason: reason }),
    });
    await loadOverview();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5] text-xs text-[#6b6b66]">
        Loading admin console...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f7f7f5] px-4 py-16">
        <div className="mx-auto max-w-sm rounded-lg border border-[#e4e4e0] bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#141413]" />
              <h1 className="text-base font-semibold text-[#141413]">
                Platform admin
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@eventdesk.local");
                setPassword("Admin@1234");
              }}
              className="font-mono text-[11px] text-[#0d6e4f] hover:underline"
            >
              Fill demo
            </button>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Admin email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
              />
            </div>
            {error && (
              <p className="rounded bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="h-9 w-full rounded-md bg-[#141413] text-xs font-medium text-white"
            >
              {submitting ? "Signing in..." : "Sign in to admin"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-4 block text-center text-xs text-[#6b6b66] hover:underline"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <header className="border-b border-[#e4e4e0] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#141413]">
            <Shield className="h-4 w-4" />
            <span>EventDesk Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#6b6b66]">
              {data.admin.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded border border-[#e4e4e0] px-2.5 py-1 text-xs text-[#6b6b66] hover:text-[#141413]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ["Organizations", data.stats.totalOrganizations],
            ["Total events", data.stats.totalEvents],
            ["Published events", data.stats.publishedEvents],
            ["Platform registrations", data.stats.totalRegistrations],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="rounded-lg border border-[#e4e4e0] bg-white px-5 py-4"
            >
              <p className="text-xs text-[#6b6b66]">{label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                {val}
              </p>
            </div>
          ))}
        </div>

        {/* Organizations Table */}
        <section className="rounded-lg border border-[#e4e4e0] bg-white">
          <div className="border-b border-[#e4e4e0] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#141413]">
              Organizations ({data.organizations.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e4e4e0] bg-[#fafaf8] text-[11px] text-[#6b6b66]">
                <tr>
                  <th className="px-4 py-2.5">Organization</th>
                  <th className="px-4 py-2.5">Contact</th>
                  <th className="px-4 py-2.5">Events</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0ec]">
                {data.organizations.map((org) => (
                  <tr key={org.id}>
                    <td className="px-4 py-3 font-medium text-[#141413]">
                      {org.name}
                    </td>
                    <td className="px-4 py-3 text-[#6b6b66]">
                      {org.email} · {org.phone}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {org._count.events}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                          org.isActive
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {org.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleOrgActive(org.id, org.isActive)}
                        className="rounded border border-[#e4e4e0] px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:bg-[#f7f7f5]"
                      >
                        {org.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Events Table */}
        <section className="rounded-lg border border-[#e4e4e0] bg-white">
          <div className="border-b border-[#e4e4e0] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#141413]">
              All events ({data.events.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e4e4e0] bg-[#fafaf8] text-[11px] text-[#6b6b66]">
                <tr>
                  <th className="px-4 py-2.5">Event</th>
                  <th className="px-4 py-2.5">Organization</th>
                  <th className="px-4 py-2.5">Registrations</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0ec]">
                {data.events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-[#141413]">
                          {ev.name}
                        </span>
                        <Link
                          href={`/event/${ev.slug}`}
                          target="_blank"
                          className="text-[#6b6b66] hover:text-[#141413]"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                      <span className="font-mono text-[10px] text-[#6b6b66]">
                        /event/{ev.slug}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#6b6b66]">
                      {ev.organization.name}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {ev._count.registrations}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      {ev.isTakedown ? (
                        <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                          Taken down
                        </span>
                      ) : (
                        <span className="rounded bg-[#f2f2ee] px-2 py-0.5 text-[11px] font-medium text-[#141413]">
                          {ev.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          toggleEventTakedown(ev.id, ev.isTakedown)
                        }
                        className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                          ev.isTakedown
                            ? "border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                            : "border-red-200 text-red-700 hover:bg-red-50"
                        }`}
                      >
                        {ev.isTakedown ? "Restore event" : "Take down"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

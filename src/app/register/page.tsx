"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppNav } from "@/components/AppNav";
import { FileUploadField } from "@/components/FileUploadField";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    logoUrl: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav />

      <main className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <div className="rounded-lg border border-[#e4e4e0] bg-white p-6 sm:p-8">
          <h1 className="text-lg font-semibold text-[#141413]">
            Register your organization
          </h1>
          <p className="mt-1 text-xs text-[#6b6b66]">
            Create a workspace to publish events and manage participants.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Organization name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Apex Tech Collective"
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Work email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="team@organization.org"
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141413]">
                  Phone number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
              />
            </div>

            <FileUploadField
              label="Organization logo (optional)"
              value={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
            />

            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Short summary of your organization or community"
                className="mt-1 w-full rounded-md border border-[#e4e4e0] bg-white p-3 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-9 w-full rounded-md bg-[#141413] text-sm font-medium text-white transition-colors hover:bg-[#2a2a28] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create organization"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6b6b66]">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-medium text-[#141413] underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

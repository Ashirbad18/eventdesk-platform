"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppNav } from "@/components/AppNav";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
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

  function fillDemoCredentials() {
    setEmail("demo@eventdesk.local");
    setPassword("Demo@1234");
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav />

      <main className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
        <div className="rounded-lg border border-[#e4e4e0] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-[#141413]">
              Organization sign in
            </h1>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="font-mono text-[11px] text-[#0d6e4f] hover:underline"
            >
              Use demo account
            </button>
          </div>
          <p className="mt-1 text-xs text-[#6b6b66]">
            Access your events, landing page builder, and registrations.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="org@company.com"
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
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
                placeholder="••••••••"
                className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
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
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6b6b66]">
            New organization?{" "}
            <Link
              href="/register"
              className="font-medium text-[#141413] underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

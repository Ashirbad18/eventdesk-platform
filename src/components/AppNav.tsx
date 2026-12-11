"use client";

import { CalendarDays, LogOut, Plus, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AppNavProps {
  orgName?: string | null;
  orgLogoUrl?: string | null;
}

export function AppNav({ orgName, orgLogoUrl }: AppNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#e4e4e0] bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={orgName ? "/dashboard" : "/"}
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#141413]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#141413] text-white">
              <CalendarDays className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span>EventDesk</span>
          </Link>

          {orgName && (
            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                href="/dashboard"
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  pathname === "/dashboard"
                    ? "bg-[#f2f2ee] text-[#141413]"
                    : "text-[#6b6b66] hover:text-[#141413]"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/events/new"
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  pathname === "/events/new"
                    ? "bg-[#f2f2ee] text-[#141413]"
                    : "text-[#6b6b66] hover:text-[#141413]"
                }`}
              >
                New event
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {orgName ? (
            <>
              <Link
                href="/events/new"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2a2a28]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create event</span>
              </Link>

              <div className="hidden items-center gap-2 border-l border-[#e4e4e0] pl-3 sm:flex">
                {orgLogoUrl ? (
                  <img
                    src={orgLogoUrl}
                    alt={orgName}
                    className="h-6 w-6 rounded-full border border-[#e4e4e0] object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f2f2ee] text-[11px] font-semibold text-[#141413]">
                    {orgName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[140px] truncate text-xs font-medium text-[#141413]">
                  {orgName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 rounded-md border border-[#e4e4e0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#6b6b66] transition-colors hover:border-[#d0d0c9] hover:text-[#141413]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/admin"
                className="hidden items-center gap-1 text-xs font-medium text-[#6b6b66] hover:text-[#141413] sm:inline-flex"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
              <Link
                href="/login"
                className="rounded-md px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#f2f2ee]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#141413] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a28]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

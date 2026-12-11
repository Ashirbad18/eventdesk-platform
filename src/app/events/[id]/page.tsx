import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppNav } from "@/components/AppNav";
import { EventWorkspaceClient } from "@/components/EventWorkspaceClient";
import { getCurrentOrganization } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EventManagePage(context: {
  params: Promise<{ id: string }>;
}) {
  const org = await getCurrentOrganization();
  if (!org) {
    redirect("/login");
  }

  const { id } = await context.params;

  return (
    <div className="min-h-screen bg-[#f7f7f5]">
      <AppNav orgName={org.name} orgLogoUrl={org.logoUrl} />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-6 py-12 text-xs text-[#6b6b66]">
            Loading workspace...
          </div>
        }
      >
        <EventWorkspaceClient eventId={id} orgName={org.name} />
      </Suspense>
    </div>
  );
}

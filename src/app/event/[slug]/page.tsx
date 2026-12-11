import Link from "next/link";
import { LandingPageRenderer } from "@/components/LandingPageRenderer";
import { getPublicEventBySlug } from "@/lib/public-event";

export const dynamic = "force-dynamic";

export default async function PublicEventPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const event = await getPublicEventBySlug(slug);

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-4">
        <div className="max-w-md rounded-lg border border-[#e4e4e0] bg-white p-8 text-center">
          <p className="font-mono text-xs text-[#6b6b66]">404 · UNAVAILABLE</p>
          <h1 className="mt-2 text-lg font-semibold text-[#141413]">
            Event page not found
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6b6b66]">
            This event may still be in draft mode, cancelled, or the link may be
            incorrect.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-md bg-[#141413] px-4 py-2 text-xs font-medium text-white"
          >
            Browse live events
          </Link>
        </div>
      </div>
    );
  }

  return <LandingPageRenderer event={event} isPreview={false} />;
}

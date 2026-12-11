import { NextResponse } from "next/server";
import { getPublicEventBySlug } from "@/lib/public-event";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const event = await getPublicEventBySlug(slug);
  if (!event) {
    return NextResponse.json(
      { error: "Event not found or unavailable" },
      { status: 404 }
    );
  }
  return NextResponse.json({ event });
}

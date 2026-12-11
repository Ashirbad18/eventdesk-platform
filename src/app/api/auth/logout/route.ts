import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, ORG_COOKIE_NAME } from "@/lib/auth";

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") || "org";

  const response = NextResponse.json({ ok: true });
  if (scope === "admin") {
    response.cookies.delete(ADMIN_COOKIE_NAME);
  } else {
    response.cookies.delete(ORG_COOKIE_NAME);
  }
  return response;
}

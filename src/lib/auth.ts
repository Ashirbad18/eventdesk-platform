import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";

export const ORG_COOKIE_NAME = "ed_org_session";
export const ADMIN_COOKIE_NAME = "ed_admin_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "eventdesk-dev-fallback-secret-key";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: {
  sub: string;
  role: "org" | "admin";
  email: string;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string,
  expectedRole: "org" | "admin"
): Promise<{ sub: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      payload.role !== expectedRole ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { sub: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export async function getCurrentOrganization() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ORG_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = await verifySessionToken(token, "org");
  if (!verified) return null;

  const org = await prisma.organization.findUnique({
    where: { id: verified.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logoUrl: true,
      description: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!org || !org.isActive) return null;
  return org;
}

export async function requireOrganization() {
  const org = await getCurrentOrganization();
  if (!org) {
    return {
      org: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { org, errorResponse: null };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = await verifySessionToken(token, "admin");
  if (!verified) return null;

  return prisma.admin.findUnique({
    where: { id: verified.sub },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Admin authentication required" },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

export function isHttpsRequest(request?: Request): boolean {
  if (!request) return false;
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return request.url.startsWith("https://");
}

export function setAuthCookie(
  response: NextResponse,
  cookieName: string,
  token: string,
  request?: Request
) {
  response.cookies.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

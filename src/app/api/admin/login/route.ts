import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email and password required" },
        { status: 400 }
      );
    }

    const admin = await prisma.admin.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid admin credentials" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid admin credentials" },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      sub: admin.id,
      role: "admin",
      email: admin.email,
    });

    const res = NextResponse.json({
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });
    setAuthCookie(res, ADMIN_COOKIE_NAME, token, request);
    return res;
  } catch (err) {
    console.error("[Admin login error]", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

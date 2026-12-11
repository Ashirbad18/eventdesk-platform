import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ORG_COOKIE_NAME,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const org = await prisma.organization.findUnique({ where: { email } });
    if (!org) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, org.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!org.isActive) {
      return NextResponse.json(
        { error: "This organization account is deactivated. Contact platform admin." },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      sub: org.id,
      role: "org",
      email: org.email,
    });

    const response = NextResponse.json({
      organization: {
        id: org.id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logoUrl: org.logoUrl,
        description: org.description,
      },
    });
    setAuthCookie(response, ORG_COOKIE_NAME, token, request);
    return response;
  } catch (err) {
    console.error("[Login error]", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

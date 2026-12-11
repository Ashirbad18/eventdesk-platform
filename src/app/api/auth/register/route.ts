import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ORG_COOKIE_NAME,
  hashPassword,
  setAuthCookie,
  signSessionToken,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Organization name is required").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s()-]{7,18}$/, "Enter a valid phone number"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
  logoUrl: z.string().trim().optional().nullable(),
  description: z.string().trim().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.organization.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const org = await prisma.organization.create({
      data: {
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        passwordHash,
        logoUrl: parsed.data.logoUrl || null,
        description: parsed.data.description || "",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        description: true,
        isActive: true,
      },
    });

    const token = await signSessionToken({
      sub: org.id,
      role: "org",
      email: org.email,
    });

    const response = NextResponse.json({ organization: org }, { status: 201 });
    setAuthCookie(response, ORG_COOKIE_NAME, token, request);
    return response;
  } catch (err) {
    console.error("[Register error]", err);
    return NextResponse.json(
      { error: "Failed to register organization" },
      { status: 500 }
    );
  }
}

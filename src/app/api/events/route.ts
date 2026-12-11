import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOrganization } from "@/lib/auth";
import {
  createDefaultFormFields,
  createDefaultLandingConfig,
} from "@/lib/landing-defaults";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/validators";

const createEventSchema = z.object({
  name: z.string().trim().min(2, "Event name is required").max(140),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  category: z.string().trim().min(2).max(60),
  eventDate: z.string().min(1, "Event date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  mode: z.enum(["offline", "online", "hybrid"]).default("offline"),
  venue: z.string().trim().min(2, "Venue or link is required").max(300),
  organizerName: z.string().trim().min(2, "Organizer name is required").max(120),
  contactEmail: z.string().trim().email("Valid contact email is required"),
  contactPhone: z.string().trim().min(7, "Contact phone is required").max(25),
  bannerUrl: z.string().trim().optional().nullable(),
  logoUrl: z.string().trim().optional().nullable(),
  promoVideoUrl: z.string().trim().optional().nullable(),
  galleryUrls: z.array(z.string()).optional().default([]),
  slug: z.string().trim().optional(),
});

async function generateUniqueSlug(baseInput: string): Promise<string> {
  const base = slugify(baseInput) || `event-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (await prisma.event.findUnique({ where: { slug: candidate } })) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

export async function GET() {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { eventDate: "asc" },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      _count: { select: { registrations: true } },
    },
  });

  const recentRegistrations = await prisma.registration.findMany({
    where: { event: { organizationId: org.id } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      event: { select: { id: true, name: true, slug: true } },
      ticketCategory: { select: { name: true } },
    },
  });

  const totalEvents = events.length;
  const activeEvents = events.filter(
    (e) => e.status === "published" && !e.isTakedown
  ).length;
  const totalRegistrations = events.reduce(
    (sum, e) => sum + e._count.registrations,
    0
  );

  return NextResponse.json({
    stats: { totalEvents, activeEvents, totalRegistrations },
    events,
    recentRegistrations,
  });
}

export async function POST(request: Request) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  try {
    const body = await request.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event details" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const eventDate = new Date(d.eventDate);
    if (Number.isNaN(eventDate.getTime())) {
      return NextResponse.json({ error: "Invalid event date" }, { status: 400 });
    }

    const slug = await generateUniqueSlug(d.slug || d.name);
    const defaultLanding = createDefaultLandingConfig({
      name: d.name,
      description: d.description,
      bannerUrl: d.bannerUrl || null,
      venue: d.venue,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone,
    });
    const defaultFields = createDefaultFormFields();

    const created = await prisma.event.create({
      data: {
        organizationId: org.id,
        slug,
        name: d.name,
        description: d.description,
        category: d.category,
        eventDate,
        startTime: d.startTime,
        endTime: d.endTime,
        mode: d.mode,
        venue: d.venue,
        organizerName: d.organizerName,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        bannerUrl: d.bannerUrl || null,
        logoUrl: d.logoUrl || null,
        promoVideoUrl: d.promoVideoUrl || null,
        galleryUrls: JSON.stringify(d.galleryUrls || []),
        status: "draft",
        landingConfig: JSON.stringify(defaultLanding),
        ticketCategories: {
          create: [
            {
              name: "General Admission",
              description: "Standard free entry pass",
              quantity: 100,
              sortOrder: 0,
            },
          ],
        },
        formFields: {
          create: defaultFields.map((f) => ({
            label: f.label,
            fieldKey: f.fieldKey,
            fieldType: f.fieldType,
            required: f.required,
            placeholder: f.placeholder,
            options: JSON.stringify(f.options),
            validationRules: JSON.stringify(f.validationRules),
            sortOrder: f.sortOrder,
          })),
        },
      },
      include: {
        ticketCategories: true,
        formFields: true,
      },
    });

    return NextResponse.json({ event: created }, { status: 201 });
  } catch (err) {
    console.error("[Create event error]", err);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}

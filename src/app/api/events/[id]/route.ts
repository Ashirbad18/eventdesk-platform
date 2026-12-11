import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOrganization } from "@/lib/auth";
import { parseLandingConfig } from "@/lib/landing-defaults";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/validators";

async function getOwnedEvent(eventId: string, organizationId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      formFields: { orderBy: { sortOrder: "asc" } },
      registrations: {
        orderBy: { createdAt: "desc" },
        include: { ticketCategory: { select: { id: true, name: true } } },
      },
    },
  });

  if (!event || event.organizationId !== organizationId) {
    return null;
  }
  return event;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const event = await getOwnedEvent(id, org.id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  // Compute daily registration trend (Bonus)
  const trendMap = new Map<string, number>();
  for (const reg of event.registrations) {
    const day = reg.createdAt.toISOString().slice(0, 10);
    trendMap.set(day, (trendMap.get(day) || 0) + 1);
  }
  const registrationsOverTime = Array.from(trendMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));

  return NextResponse.json({
    event: {
      ...event,
      galleryUrls: safeParseArray(event.galleryUrls),
      landingConfig: parseLandingConfig(event.landingConfig, {
        name: event.name,
        description: event.description,
        bannerUrl: event.bannerUrl,
        venue: event.venue,
        contactEmail: event.contactEmail,
        contactPhone: event.contactPhone,
      }),
      formFields: event.formFields.map((f) => ({
        ...f,
        options: safeParseArray(f.options),
        validationRules: safeParseObject(f.validationRules),
      })),
    },
    registrationsOverTime,
  });
}

const patchEventSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  eventDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  mode: z.enum(["offline", "online", "hybrid"]).optional(),
  venue: z.string().trim().min(2).max(300).optional(),
  organizerName: z.string().trim().min(2).max(120).optional(),
  contactEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().min(7).max(25).optional(),
  bannerUrl: z.string().nullable().optional(),
  logoUrl: z.string().nullable().optional(),
  promoVideoUrl: z.string().nullable().optional(),
  galleryUrls: z.array(z.string()).optional(),
  slug: z.string().trim().optional(),
  status: z.enum(["draft", "published", "closed", "cancelled"]).optional(),
  maxRegistrations: z.number().int().positive().nullable().optional(),
  regStartDate: z.string().nullable().optional(),
  regEndDate: z.string().nullable().optional(),
  landingConfig: z.unknown().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.organizationId !== org.id) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = patchEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let nextSlug = existing.slug;
    if (d.slug !== undefined) {
      const cleaned = slugify(d.slug);
      if (!cleaned) {
        return NextResponse.json(
          { error: "Public URL slug cannot be empty" },
          { status: 400 }
        );
      }
      if (cleaned !== existing.slug) {
        const collision = await prisma.event.findUnique({
          where: { slug: cleaned },
        });
        if (collision) {
          return NextResponse.json(
            { error: "That public URL slug is already taken" },
            { status: 409 }
          );
        }
        nextSlug = cleaned;
      }
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        name: d.name ?? existing.name,
        description: d.description ?? existing.description,
        category: d.category ?? existing.category,
        eventDate: d.eventDate ? new Date(d.eventDate) : existing.eventDate,
        startTime: d.startTime ?? existing.startTime,
        endTime: d.endTime ?? existing.endTime,
        mode: d.mode ?? existing.mode,
        venue: d.venue ?? existing.venue,
        organizerName: d.organizerName ?? existing.organizerName,
        contactEmail: d.contactEmail ?? existing.contactEmail,
        contactPhone: d.contactPhone ?? existing.contactPhone,
        bannerUrl: d.bannerUrl !== undefined ? d.bannerUrl : existing.bannerUrl,
        logoUrl: d.logoUrl !== undefined ? d.logoUrl : existing.logoUrl,
        promoVideoUrl:
          d.promoVideoUrl !== undefined ? d.promoVideoUrl : existing.promoVideoUrl,
        galleryUrls:
          d.galleryUrls !== undefined
            ? JSON.stringify(d.galleryUrls)
            : existing.galleryUrls,
        slug: nextSlug,
        status: d.status ?? existing.status,
        maxRegistrations:
          d.maxRegistrations !== undefined
            ? d.maxRegistrations
            : existing.maxRegistrations,
        regStartDate:
          d.regStartDate !== undefined
            ? d.regStartDate
              ? new Date(d.regStartDate)
              : null
            : existing.regStartDate,
        regEndDate:
          d.regEndDate !== undefined
            ? d.regEndDate
              ? new Date(d.regEndDate)
              : null
            : existing.regEndDate,
        landingConfig:
          d.landingConfig !== undefined
            ? JSON.stringify(d.landingConfig)
            : existing.landingConfig,
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("[Update event error]", err);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing || existing.organizationId !== org.id) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

function safeParseArray(val: string): string[] {
  try {
    const p = JSON.parse(val);
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

function safeParseObject(val: string): Record<string, unknown> {
  try {
    const p = JSON.parse(val);
    return p && typeof p === "object" && !Array.isArray(p) ? p : {};
  } catch {
    return {};
  }
}

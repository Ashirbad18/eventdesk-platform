import { parseLandingConfig } from "./landing-defaults";
import { prisma } from "./prisma";
import { FormFieldDTO, LandingConfig } from "./types";

export interface PublicEventData {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  mode: string;
  venue: string;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl: string | null;
  logoUrl: string | null;
  promoVideoUrl: string | null;
  galleryUrls: string[];
  status: string;
  maxRegistrations: number | null;
  regStartDate: string | null;
  regEndDate: string | null;
  totalRegistrations: number;
  overallRemaining: number | null;
  isRegistrationOpen: boolean;
  closedReason: string | null;
  organization: {
    name: string;
    logoUrl: string | null;
    description: string;
  };
  landingConfig: LandingConfig;
  ticketCategories: Array<{
    id: string;
    name: string;
    description: string | null;
    quantity: number;
    registeredCount: number;
    remaining: number;
  }>;
  formFields: FormFieldDTO[];
}

export async function getPublicEventBySlug(
  slug: string
): Promise<PublicEventData | null> {
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organization: {
        select: {
          name: true,
          logoUrl: true,
          description: true,
          isActive: true,
        },
      },
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      formFields: { orderBy: { sortOrder: "asc" } },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) return null;
  if (
    event.isTakedown ||
    !event.organization.isActive ||
    event.status === "draft" ||
    event.status === "cancelled"
  ) {
    return null;
  }

  const now = new Date();
  const totalRegistrations = event._count.registrations;

  const ticketCategories = event.ticketCategories.map((cat) => {
    const registeredCount = cat._count.registrations;
    const catRemaining = Math.max(0, cat.quantity - registeredCount);
    const overallLeft =
      event.maxRegistrations !== null
        ? Math.max(0, event.maxRegistrations - totalRegistrations)
        : catRemaining;

    return {
      id: cat.id,
      name: cat.name,
      description: cat.description,
      quantity: cat.quantity,
      registeredCount,
      remaining: Math.min(catRemaining, overallLeft),
    };
  });

  const totalCategoryRemaining = ticketCategories.reduce(
    (sum, c) => sum + c.remaining,
    0
  );
  const overallRemaining =
    event.maxRegistrations !== null
      ? Math.max(0, event.maxRegistrations - totalRegistrations)
      : totalCategoryRemaining;

  let isRegistrationOpen = true;
  let closedReason: string | null = null;

  if (event.status === "closed") {
    isRegistrationOpen = false;
    closedReason = "Registrations have been closed by the organizer.";
  } else if (event.regStartDate && now < event.regStartDate) {
    isRegistrationOpen = false;
    closedReason = `Registrations open on ${event.regStartDate.toLocaleDateString(
      "en-IN",
      { dateStyle: "medium" }
    )}.`;
  } else if (event.regEndDate && now > event.regEndDate) {
    isRegistrationOpen = false;
    closedReason = "The registration window has ended.";
  } else if (overallRemaining <= 0 || totalCategoryRemaining <= 0) {
    isRegistrationOpen = false;
    closedReason = "All seats are sold out.";
  }

  let galleryUrls: string[] = [];
  try {
    const parsed = JSON.parse(event.galleryUrls);
    if (Array.isArray(parsed)) galleryUrls = parsed;
  } catch {
    galleryUrls = [];
  }

  return {
    id: event.id,
    slug: event.slug,
    name: event.name,
    description: event.description,
    category: event.category,
    eventDate: event.eventDate.toISOString(),
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
    venue: event.venue,
    organizerName: event.organizerName,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    bannerUrl: event.bannerUrl,
    logoUrl: event.logoUrl,
    promoVideoUrl: event.promoVideoUrl,
    galleryUrls,
    status: event.status,
    maxRegistrations: event.maxRegistrations,
    regStartDate: event.regStartDate ? event.regStartDate.toISOString() : null,
    regEndDate: event.regEndDate ? event.regEndDate.toISOString() : null,
    totalRegistrations,
    overallRemaining,
    isRegistrationOpen,
    closedReason,
    organization: {
      name: event.organization.name,
      logoUrl: event.organization.logoUrl,
      description: event.organization.description,
    },
    landingConfig: parseLandingConfig(event.landingConfig, {
      name: event.name,
      description: event.description,
      bannerUrl: event.bannerUrl,
      venue: event.venue,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
    }),
    ticketCategories,
    formFields: event.formFields.map((f) => ({
      id: f.id,
      label: f.label,
      fieldKey: f.fieldKey,
      fieldType: f.fieldType as FormFieldDTO["fieldType"],
      required: f.required,
      placeholder: f.placeholder || "",
      options: safeJsonArray(f.options),
      validationRules: safeJsonObj(f.validationRules),
      sortOrder: f.sortOrder,
    })),
  };
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeJsonObj(raw: string) {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

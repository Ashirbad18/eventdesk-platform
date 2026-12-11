import { FormFieldDTO, LandingConfig, LandingSectionType } from "./types";

export const SECTION_LABELS: Record<LandingSectionType, string> = {
  about: "About the Event",
  schedule: "Event Schedule",
  speakers: "Speakers & Guests",
  sponsors: "Sponsors",
  venue: "Venue Details",
  faqs: "FAQs",
  contact: "Contact Information",
};

export function createDefaultSection(type: LandingSectionType) {
  const id = `${type}-${Math.random().toString(36).slice(2, 7)}`;
  switch (type) {
    case "about":
      return {
        id,
        type,
        title: "About the Event",
        enabled: true,
        data: {
          content:
            "Join practitioners, students, and builders for a focused day of sessions, hands-on workshops, and networking.",
        },
      };
    case "schedule":
      return {
        id,
        type,
        title: "Event Schedule",
        enabled: true,
        data: {
          items: [
            {
              time: "09:30 AM",
              title: "Registration & Morning Coffee",
              speaker: "Organizing Team",
              description: "Check in at the front desk and collect your badge.",
            },
            {
              time: "10:30 AM",
              title: "Opening Keynote",
              speaker: "Guest Speaker",
              description: "Setting the stage and key themes for the day.",
            },
          ],
        },
      };
    case "speakers":
      return {
        id,
        type,
        title: "Speakers & Guests",
        enabled: true,
        data: {
          items: [
            {
              name: "Aarav Mehta",
              role: "Principal Engineer",
              bio: "Leads platform architecture and developer tooling.",
              photoUrl: "",
            },
          ],
        },
      };
    case "sponsors":
      return {
        id,
        type,
        title: "Sponsors",
        enabled: false,
        data: {
          items: [
            {
              name: "Acme Labs",
              tier: "Community Partner",
              logoUrl: "",
              website: "https://example.com",
            },
          ],
        },
      };
    case "venue":
      return {
        id,
        type,
        title: "Venue Details",
        enabled: true,
        data: {
          addressNote: "Main Auditorium, Ground Floor. Doors open 30 minutes prior.",
          mapHint: "Near City Center Metro Station",
        },
      };
    case "faqs":
      return {
        id,
        type,
        title: "FAQs",
        enabled: true,
        data: {
          items: [
            {
              question: "Is there any registration fee?",
              answer: "No, all ticket categories are completely free.",
            },
            {
              question: "Can I update my details after registering?",
              answer: "Please reach out to the organizer contact email with your registration ID.",
            },
          ],
        },
      };
    case "contact":
      return {
        id,
        type,
        title: "Contact Information",
        enabled: true,
        data: {
          email: "",
          phone: "",
          note: "Questions about accessibility, group passes, or schedule? Reach out directly.",
        },
      };
  }
}

export function createDefaultLandingConfig(params: {
  name: string;
  description: string;
  bannerUrl?: string | null;
  venue: string;
  contactEmail: string;
  contactPhone: string;
}): LandingConfig {
  return {
    template: "editorial",
    accentColor: "#0D6E4F",
    surfaceTint: "paper",
    fontStyle: "sans",
    headline: params.name,
    subheadline: params.description.slice(0, 160),
    highlights: [
      "Free entry with prior registration",
      "Curated sessions & live Q&A",
      "Certificate / confirmation pass included",
    ],
    heroImageUrl: params.bannerUrl || "",
    sections: [
      {
        id: "about-default",
        type: "about",
        title: "About the Event",
        enabled: true,
        data: { content: params.description },
      },
      createDefaultSection("schedule"),
      createDefaultSection("speakers"),
      createDefaultSection("sponsors"),
      {
        id: "venue-default",
        type: "venue",
        title: "Venue Details",
        enabled: true,
        data: {
          addressNote: params.venue,
          mapHint: "Doors open 30 minutes before start time.",
        },
      },
      createDefaultSection("faqs"),
      {
        id: "contact-default",
        type: "contact",
        title: "Contact Information",
        enabled: true,
        data: {
          email: params.contactEmail,
          phone: params.contactPhone,
          note: "Reach out to the event desk for any queries.",
        },
      },
    ],
  };
}

export function parseLandingConfig(
  raw: string | null | undefined,
  fallback: {
    name: string;
    description: string;
    bannerUrl?: string | null;
    venue: string;
    contactEmail: string;
    contactPhone: string;
  }
): LandingConfig {
  const base = createDefaultLandingConfig(fallback);
  if (!raw || raw === "{}") return base;
  try {
    const parsed = JSON.parse(raw) as Partial<LandingConfig>;
    return {
      template: parsed.template === "split" ? "split" : "editorial",
      accentColor: parsed.accentColor || base.accentColor,
      surfaceTint:
        parsed.surfaceTint === "white" || parsed.surfaceTint === "slate"
          ? parsed.surfaceTint
          : "paper",
      fontStyle:
        parsed.fontStyle === "serif" || parsed.fontStyle === "mono"
          ? parsed.fontStyle
          : "sans",
      headline: parsed.headline ?? base.headline,
      subheadline: parsed.subheadline ?? base.subheadline,
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights
        : base.highlights,
      heroImageUrl: parsed.heroImageUrl ?? base.heroImageUrl,
      sections:
        Array.isArray(parsed.sections) && parsed.sections.length > 0
          ? parsed.sections
          : base.sections,
    };
  } catch {
    return base;
  }
}

export function createDefaultFormFields(): FormFieldDTO[] {
  return [
    {
      label: "Full Name",
      fieldKey: "full_name",
      fieldType: "short_text",
      required: true,
      placeholder: "Enter your full name",
      options: [],
      validationRules: { minLength: 2, maxLength: 100 },
      sortOrder: 0,
    },
    {
      label: "Email Address",
      fieldKey: "email",
      fieldType: "email",
      required: true,
      placeholder: "you@example.com",
      options: [],
      validationRules: {},
      sortOrder: 1,
    },
    {
      label: "Phone Number",
      fieldKey: "phone",
      fieldType: "phone",
      required: true,
      placeholder: "+91 98765 43210",
      options: [],
      validationRules: {},
      sortOrder: 2,
    },
    {
      label: "College / Company",
      fieldKey: "organization",
      fieldType: "short_text",
      required: false,
      placeholder: "Your institution or workplace",
      options: [],
      validationRules: {},
      sortOrder: 3,
    },
  ];
}

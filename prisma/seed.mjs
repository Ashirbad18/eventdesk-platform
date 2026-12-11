import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const orgPassword = await bcrypt.hash("Demo@1234", 10);
  const adminPassword = await bcrypt.hash("Admin@1234", 10);

  const admin = await prisma.admin.upsert({
    where: { email: "admin@eventdesk.local" },
    update: {},
    create: {
      name: "Platform Admin",
      email: "admin@eventdesk.local",
      passwordHash: adminPassword,
    },
  });

  const org = await prisma.organization.upsert({
    where: { email: "demo@eventdesk.local" },
    update: {},
    create: {
      name: "Apex Tech Collective",
      email: "demo@eventdesk.local",
      phone: "+91 98765 43210",
      passwordHash: orgPassword,
      description:
        "Community-driven engineering conferences, hands-on workshops, and university developer summits.",
      isActive: true,
    },
  });

  const existingEvent = await prisma.event.findUnique({
    where: { slug: "techfest-2027" },
  });

  if (!existingEvent) {
    const landingConfig = {
      template: "editorial",
      accentColor: "#0D6E4F",
      surfaceTint: "paper",
      fontStyle: "sans",
      headline: "TechFest Summit 2027",
      subheadline:
        "A full-day engineering and product conference for builders, students, and early-stage teams.",
      highlights: [
        "12 technical sessions across 2 tracks",
        "Hands-on system design & API labs",
        "Free admission with verified registration pass",
      ],
      heroImageUrl: "",
      sections: [
        {
          id: "about-1",
          type: "about",
          title: "About the Event",
          enabled: true,
          data: {
            content:
              "TechFest Summit brings together software engineers, product designers, and final-year students for practical deep dives into backend architecture, reliability, and frontend craft. No vendor pitches—just working code, real trade-offs, and hallway conversations.",
          },
        },
        {
          id: "schedule-1",
          type: "schedule",
          title: "Event Schedule",
          enabled: true,
          data: {
            items: [
              {
                time: "09:30 AM",
                title: "Check-in & Breakfast",
                speaker: "Volunteer Desk",
                description: "QR badge verification at Main Lobby.",
              },
              {
                time: "10:15 AM",
                title: "Designing Multi-Tenant Data Models",
                speaker: "Rohan Kulkarni",
                description: "Row isolation, indexing, and safe migrations.",
              },
              {
                time: "12:00 PM",
                title: "Zero-Downtime API Deployments",
                speaker: "Meera Nair",
                description: "Contract testing and rollback playbooks.",
              },
              {
                time: "02:30 PM",
                title: "Lightning Demos & Open Q&A",
                speaker: "Community Builders",
                description: "Five 8-minute project walkthroughs.",
              },
            ],
          },
        },
        {
          id: "speakers-1",
          type: "speakers",
          title: "Speakers & Guests",
          enabled: true,
          data: {
            items: [
              {
                name: "Rohan Kulkarni",
                role: "Staff Backend Engineer, FinStack",
                bio: "Builds high-throughput ledger systems and developer infrastructure.",
                photoUrl: "",
              },
              {
                name: "Meera Nair",
                role: "Platform Lead, CloudGrid",
                bio: "Focuses on observability, CI pipelines, and SRE practices.",
                photoUrl: "",
              },
            ],
          },
        },
        {
          id: "sponsors-1",
          type: "sponsors",
          title: "Sponsors",
          enabled: true,
          data: {
            items: [
              {
                name: "Addon Shareware",
                tier: "Community Partner",
                logoUrl: "",
                website: "https://example.com",
              },
              {
                name: "DevKit Labs",
                tier: "Venue Partner",
                logoUrl: "",
                website: "https://example.com",
              },
            ],
          },
        },
        {
          id: "venue-1",
          type: "venue",
          title: "Venue Details",
          enabled: true,
          data: {
            addressNote: "Auditorium B, Innovation Park, MG Road, Bengaluru 560001",
            mapHint: "5 min walk from Trinity Metro Station. Paid basement parking available.",
          },
        },
        {
          id: "faqs-1",
          type: "faqs",
          title: "FAQs",
          enabled: true,
          data: {
            items: [
              {
                question: "Do I need to carry a printed ticket?",
                answer:
                  "No, showing your registration code or QR pass on your phone at the desk is enough.",
              },
              {
                question: "Who is eligible for the Student Pass?",
                answer:
                  "Any currently enrolled undergraduate or postgraduate student with a valid college ID.",
              },
            ],
          },
        },
        {
          id: "contact-1",
          type: "contact",
          title: "Contact Information",
          enabled: true,
          data: {
            email: "summit@apextech.local",
            phone: "+91 98765 43210",
            note: "Write to us at least 24 hours ahead for accessibility requests.",
          },
        },
      ],
    };

    const upcomingDate = new Date();
    upcomingDate.setDate(upcomingDate.getDate() + 21);

    const regEnd = new Date();
    regEnd.setDate(regEnd.getDate() + 20);

    const event = await prisma.event.create({
      data: {
        organizationId: org.id,
        slug: "techfest-2027",
        name: "TechFest Summit 2027",
        description:
          "A full-day engineering and product conference for builders, students, and early-stage teams.",
        category: "Conference",
        eventDate: upcomingDate,
        startTime: "09:30",
        endTime: "17:30",
        mode: "offline",
        venue: "Auditorium B, Innovation Park, Bengaluru",
        organizerName: "Apex Tech Collective",
        contactEmail: "summit@apextech.local",
        contactPhone: "+91 98765 43210",
        status: "published",
        maxRegistrations: 250,
        regStartDate: new Date(Date.now() - 86400000 * 5),
        regEndDate: regEnd,
        landingConfig: JSON.stringify(landingConfig),
        ticketCategories: {
          create: [
            {
              name: "General",
              description: "Open access to all talks and workshops",
              quantity: 120,
              sortOrder: 0,
            },
            {
              name: "Student Pass",
              description: "For university & college students",
              quantity: 100,
              sortOrder: 1,
            },
            {
              name: "VIP",
              description: "Front-row seating & speaker lunch",
              quantity: 30,
              sortOrder: 2,
            },
          ],
        },
        formFields: {
          create: [
            {
              label: "Full Name",
              fieldKey: "full_name",
              fieldType: "short_text",
              required: true,
              placeholder: "e.g. Ananya Sharma",
              options: "[]",
              validationRules: JSON.stringify({ minLength: 2, maxLength: 100 }),
              sortOrder: 0,
            },
            {
              label: "Email Address",
              fieldKey: "email",
              fieldType: "email",
              required: true,
              placeholder: "you@domain.com",
              options: "[]",
              validationRules: "{}",
              sortOrder: 1,
            },
            {
              label: "Phone Number",
              fieldKey: "phone",
              fieldType: "phone",
              required: true,
              placeholder: "+91 98765 00000",
              options: "[]",
              validationRules: "{}",
              sortOrder: 2,
            },
            {
              label: "College / Company",
              fieldKey: "organization",
              fieldType: "short_text",
              required: true,
              placeholder: "Institution or organization",
              options: "[]",
              validationRules: "{}",
              sortOrder: 3,
            },
            {
              label: "Role / Track Interest",
              fieldKey: "track_interest",
              fieldType: "dropdown",
              required: true,
              placeholder: "",
              options: JSON.stringify([
                "Backend & Systems",
                "Frontend & UI",
                "DevOps & Cloud",
                "Student / Fresher",
              ]),
              validationRules: "{}",
              sortOrder: 4,
            },
          ],
        },
      },
      include: { ticketCategories: true },
    });

    const tickets = event.ticketCategories;
    const sampleParticipants = [
      {
        code: "REG-2026-A104F1",
        name: "Ananya Sharma",
        email: "ananya.sharma@example.com",
        phone: "+91 98111 22334",
        org: "RV College of Engineering",
        track: "Backend & Systems",
        ticketId: tickets[1].id,
        daysAgo: 3,
      },
      {
        code: "REG-2026-B209C3",
        name: "Vikramaditya Rao",
        email: "vikram.rao@example.com",
        phone: "+91 98222 33445",
        org: "CloudGrid Systems",
        track: "DevOps & Cloud",
        ticketId: tickets[0].id,
        daysAgo: 2,
      },
      {
        code: "REG-2026-C318D7",
        name: "Priya Menon",
        email: "priya.menon@example.com",
        phone: "+91 98333 44556",
        org: "PixelCraft Studio",
        track: "Frontend & UI",
        ticketId: tickets[2].id,
        daysAgo: 2,
      },
      {
        code: "REG-2026-D422E9",
        name: "Kabir Verma",
        email: "kabir.verma@example.com",
        phone: "+91 98444 55667",
        org: "IIIT Bangalore",
        track: "Student / Fresher",
        ticketId: tickets[1].id,
        daysAgo: 1,
      },
      {
        code: "REG-2026-E530A2",
        name: "Sneha Deshmukh",
        email: "sneha.d@example.com",
        phone: "+91 98555 66778",
        org: "FinStack",
        track: "Backend & Systems",
        ticketId: tickets[0].id,
        daysAgo: 0,
      },
    ];

    for (const p of sampleParticipants) {
      await prisma.registration.create({
        data: {
          registrationCode: p.code,
          eventId: event.id,
          ticketCategoryId: p.ticketId,
          participantName: p.name,
          participantEmail: p.email,
          participantPhone: p.phone,
          responses: JSON.stringify({
            full_name: p.name,
            email: p.email,
            phone: p.phone,
            organization: p.org,
            track_interest: p.track,
          }),
          emailSent: true,
          emailLog: "Seeded sample registration",
          createdAt: new Date(Date.now() - p.daysAgo * 86400000),
        },
      });
    }
  }

  const pastSlug = "builder-meetup-14";
  const existingPast = await prisma.event.findUnique({
    where: { slug: pastSlug },
  });

  if (!existingPast) {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 18);

    await prisma.event.create({
      data: {
        organizationId: org.id,
        slug: pastSlug,
        name: "Builder Meetup #14 — Web Performance",
        description:
          "Evening lightning talks and code clinics focused on Core Web Vitals and database query tuning.",
        category: "Meetup",
        eventDate: pastDate,
        startTime: "18:00",
        endTime: "20:30",
        mode: "online",
        venue: "Google Meet (Link shared upon registration)",
        organizerName: "Apex Tech Collective",
        contactEmail: "meetups@apextech.local",
        contactPhone: "+91 98765 43210",
        status: "closed",
        maxRegistrations: 80,
        landingConfig: JSON.stringify({
          template: "split",
          accentColor: "#1D4ED8",
          surfaceTint: "white",
          fontStyle: "sans",
          headline: "Builder Meetup #14 — Web Performance",
          subheadline: "Practical diagnostics for slow React renders and N+1 queries.",
          highlights: ["Live profiling session", "Open Q&A"],
          heroImageUrl: "",
          sections: [
            {
              id: "about-past",
              type: "about",
              title: "About the Event",
              enabled: true,
              data: {
                content:
                  "Monthly online meetup for full-stack engineers. Recorded sessions are archived after the event.",
              },
            },
          ],
        }),
        ticketCategories: {
          create: [
            {
              name: "Online Attendee",
              description: "Free livestream seat",
              quantity: 80,
              sortOrder: 0,
            },
          ],
        },
        formFields: {
          create: [
            {
              label: "Full Name",
              fieldKey: "full_name",
              fieldType: "short_text",
              required: true,
              placeholder: "Your name",
              options: "[]",
              validationRules: "{}",
              sortOrder: 0,
            },
            {
              label: "Email Address",
              fieldKey: "email",
              fieldType: "email",
              required: true,
              placeholder: "you@example.com",
              options: "[]",
              validationRules: "{}",
              sortOrder: 1,
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed:", {
    orgEmail: org.email,
    adminEmail: admin.email,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { sendRegistrationConfirmationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { FormFieldDTO } from "@/lib/types";
import {
  extractParticipantSummary,
  validateDynamicSubmission,
} from "@/lib/validators";

function generateRegistrationCode(): string {
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  const year = new Date().getFullYear();
  return `REG-${year}-${suffix}`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    const body = await request.json();
    const ticketCategoryId =
      typeof body?.ticketCategoryId === "string" ? body.ticketCategoryId : "";
    const responses =
      body?.responses && typeof body.responses === "object"
        ? (body.responses as Record<string, unknown>)
        : {};

    if (!ticketCategoryId) {
      return NextResponse.json(
        { error: "Please select a ticket category" },
        { status: 400 }
      );
    }

    const eventRecord = await prisma.event.findUnique({
      where: { slug },
      include: {
        organization: { select: { isActive: true, name: true } },
        formFields: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (
      !eventRecord ||
      eventRecord.isTakedown ||
      !eventRecord.organization.isActive
    ) {
      return NextResponse.json(
        { error: "Event is unavailable" },
        { status: 404 }
      );
    }

    if (eventRecord.status !== "published") {
      return NextResponse.json(
        { error: "Registrations are currently closed for this event" },
        { status: 400 }
      );
    }

    const now = new Date();
    if (eventRecord.regStartDate && now < eventRecord.regStartDate) {
      return NextResponse.json(
        { error: "Registrations have not opened yet" },
        { status: 400 }
      );
    }
    if (eventRecord.regEndDate && now > eventRecord.regEndDate) {
      return NextResponse.json(
        { error: "The registration deadline has passed" },
        { status: 400 }
      );
    }

    const formFields: FormFieldDTO[] = eventRecord.formFields.map((f) => ({
      id: f.id,
      label: f.label,
      fieldKey: f.fieldKey,
      fieldType: f.fieldType as FormFieldDTO["fieldType"],
      required: f.required,
      placeholder: f.placeholder || "",
      options: JSON.parse(f.options || "[]"),
      validationRules: JSON.parse(f.validationRules || "{}"),
      sortOrder: f.sortOrder,
    }));

    const fieldErrors = validateDynamicSubmission(formFields, responses);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const summary = extractParticipantSummary(formFields, responses);
    const registrationCode = generateRegistrationCode();

    const txResult = await prisma.$transaction(async (tx) => {
      const category = await tx.ticketCategory.findFirst({
        where: { id: ticketCategoryId, eventId: eventRecord.id },
        include: { _count: { select: { registrations: true } } },
      });

      if (!category) {
        return { error: "Selected ticket category is invalid", status: 400 };
      }

      if (category._count.registrations >= category.quantity) {
        return {
          error: `"${category.name}" is sold out. Please select another category.`,
          status: 409,
        };
      }

      if (eventRecord.maxRegistrations !== null) {
        const totalRegs = await tx.registration.count({
          where: { eventId: eventRecord.id },
        });
        if (totalRegs >= eventRecord.maxRegistrations) {
          return {
            error: "Maximum event capacity has been reached.",
            status: 409,
          };
        }
      }

      const created = await tx.registration.create({
        data: {
          registrationCode,
          eventId: eventRecord.id,
          ticketCategoryId: category.id,
          participantName: summary.name,
          participantEmail: summary.email,
          participantPhone: summary.phone,
          responses: JSON.stringify(responses),
        },
      });

      return { created, categoryName: category.name };
    });

    if ("error" in txResult) {
      return NextResponse.json(
        { error: txResult.error },
        { status: txResult.status }
      );
    }

    const formattedDate = eventRecord.eventDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const emailResult = await sendRegistrationConfirmationEmail({
      to: summary.email,
      participantName: summary.name,
      registrationCode,
      eventName: eventRecord.name,
      eventDate: formattedDate,
      startTime: eventRecord.startTime,
      endTime: eventRecord.endTime,
      venue: eventRecord.venue,
      mode: eventRecord.mode,
      ticketName: txResult.categoryName,
      organizerName: eventRecord.organizerName,
      contactEmail: eventRecord.contactEmail,
    });

    await prisma.registration.update({
      where: { id: txResult.created.id },
      data: {
        emailSent: emailResult.sent,
        emailLog: emailResult.info,
      },
    });

    const qrPayload = JSON.stringify({
      code: registrationCode,
      event: eventRecord.slug,
      ticket: txResult.categoryName,
      name: summary.name,
    });
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1,
      color: { dark: "#141413", light: "#FFFFFF" },
    });

    return NextResponse.json(
      {
        registration: {
          id: txResult.created.id,
          registrationCode,
          participantName: summary.name,
          participantEmail: summary.email,
          ticketName: txResult.categoryName,
          emailSent: emailResult.sent,
          emailInfo: emailResult.info,
          qrDataUrl,
          createdAt: txResult.created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Public register error]", err);
    return NextResponse.json(
      { error: "Failed to complete registration" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toFieldKey } from "@/lib/validators";

const fieldSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Field label is required").max(80),
  fieldKey: z.string().trim().optional(),
  fieldType: z.enum([
    "short_text",
    "long_text",
    "email",
    "phone",
    "number",
    "dropdown",
    "radio",
    "checkbox",
    "date",
    "file",
  ]),
  required: z.boolean().default(false),
  placeholder: z.string().max(120).optional().default(""),
  options: z.array(z.string().trim()).optional().default([]),
  validationRules: z
    .object({
      minLength: z.number().int().nonnegative().optional(),
      maxLength: z.number().int().positive().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
    })
    .optional()
    .default({}),
});

const payloadSchema = z.object({
  fields: z.array(fieldSchema).min(1, "At least one registration field is required"),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { org, errorResponse } = await requireOrganization();
  if (errorResponse || !org) return errorResponse!;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || event.organizationId !== org.id) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form fields" },
        { status: 400 }
      );
    }

    // Ensure unique fieldKeys within the event
    const usedKeys = new Set<string>();
    const normalized = parsed.data.fields.map((f, idx) => {
      const baseKey = toFieldKey(f.fieldKey || f.label, idx);
      let key = baseKey;
      let n = 1;
      while (usedKeys.has(key)) {
        n += 1;
        key = `${baseKey}_${n}`;
      }
      usedKeys.add(key);

      return {
        eventId: id,
        label: f.label,
        fieldKey: key,
        fieldType: f.fieldType,
        required: f.required,
        placeholder: f.placeholder || "",
        options: JSON.stringify(
          (f.options || []).filter((o) => o.trim().length > 0)
        ),
        validationRules: JSON.stringify(f.validationRules || {}),
        sortOrder: idx,
      };
    });

    await prisma.$transaction(async (tx) => {
      await tx.formField.deleteMany({ where: { eventId: id } });
      await tx.formField.createMany({ data: normalized });
    });

    const saved = await prisma.formField.findMany({
      where: { eventId: id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({
      formFields: saved.map((f) => ({
        ...f,
        options: JSON.parse(f.options),
        validationRules: JSON.parse(f.validationRules),
      })),
    });
  } catch (err) {
    console.error("[Save form fields error]", err);
    return NextResponse.json(
      { error: "Failed to save registration form" },
      { status: 500 }
    );
  }
}

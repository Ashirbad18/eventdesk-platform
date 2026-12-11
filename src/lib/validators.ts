import { FormFieldDTO, ValidationRules } from "./types";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function toFieldKey(label: string, fallbackIndex = 0): string {
  const key = label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return key || `field_${fallbackIndex + 1}`;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+]?[\d\s()-]{7,18}$/;

export function validateDynamicSubmission(
  fields: FormFieldDTO[],
  values: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = values[field.fieldKey];
    const rules: ValidationRules = field.validationRules || {};

    if (field.fieldType === "checkbox") {
      const arr = Array.isArray(raw) ? raw : [];
      if (field.required && arr.length === 0) {
        errors[field.fieldKey] = `${field.label} is required`;
      }
      continue;
    }

    const strVal = typeof raw === "string" ? raw.trim() : raw !== undefined && raw !== null ? String(raw).trim() : "";

    if (!strVal) {
      if (field.required) {
        errors[field.fieldKey] = `${field.label} is required`;
      }
      continue;
    }

    if (field.fieldType === "email" && !EMAIL_REGEX.test(strVal)) {
      errors[field.fieldKey] = "Enter a valid email address";
      continue;
    }

    if (field.fieldType === "phone" && !PHONE_REGEX.test(strVal)) {
      errors[field.fieldKey] = "Enter a valid phone number";
      continue;
    }

    if (field.fieldType === "number") {
      const num = Number(strVal);
      if (Number.isNaN(num)) {
        errors[field.fieldKey] = "Enter a valid number";
        continue;
      }
      if (typeof rules.min === "number" && num < rules.min) {
        errors[field.fieldKey] = `Must be at least ${rules.min}`;
        continue;
      }
      if (typeof rules.max === "number" && num > rules.max) {
        errors[field.fieldKey] = `Must be at most ${rules.max}`;
        continue;
      }
    }

    if (field.fieldType === "short_text" || field.fieldType === "long_text") {
      if (typeof rules.minLength === "number" && strVal.length < rules.minLength) {
        errors[field.fieldKey] = `Minimum ${rules.minLength} characters`;
        continue;
      }
      if (typeof rules.maxLength === "number" && strVal.length > rules.maxLength) {
        errors[field.fieldKey] = `Maximum ${rules.maxLength} characters`;
        continue;
      }
    }

    if (
      (field.fieldType === "dropdown" || field.fieldType === "radio") &&
      field.options.length > 0 &&
      !field.options.includes(strVal)
    ) {
      errors[field.fieldKey] = "Select a valid option";
      continue;
    }

    if (field.fieldType === "date") {
      const d = Date.parse(strVal);
      if (Number.isNaN(d)) {
        errors[field.fieldKey] = "Enter a valid date";
      }
    }
  }

  return errors;
}

export function extractParticipantSummary(
  fields: FormFieldDTO[],
  values: Record<string, unknown>
): { name: string; email: string; phone: string | null } {
  const byType = (type: string) =>
    fields.find((f) => f.fieldType === type)?.fieldKey;

  const nameKey =
    fields.find((f) => /name/i.test(f.fieldKey) || /name/i.test(f.label))
      ?.fieldKey || fields[0]?.fieldKey;
  const emailKey = byType("email") || fields.find((f) => /email/i.test(f.label))?.fieldKey;
  const phoneKey = byType("phone") || fields.find((f) => /phone|mobile/i.test(f.label))?.fieldKey;

  const getString = (key?: string) => {
    if (!key) return "";
    const v = values[key];
    return typeof v === "string" ? v.trim() : "";
  };

  return {
    name: getString(nameKey) || "Attendee",
    email: getString(emailKey) || "not-provided@example.com",
    phone: getString(phoneKey) || null,
  };
}

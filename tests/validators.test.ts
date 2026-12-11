import assert from "node:assert/strict";
import test from "node:test";
import { parseLandingConfig } from "../src/lib/landing-defaults";
import type { FormFieldDTO } from "../src/lib/types";
import {
  extractParticipantSummary,
  slugify,
  toFieldKey,
  validateDynamicSubmission,
} from "../src/lib/validators";

test("slugify produces clean URL slugs", () => {
  assert.equal(slugify("TechFest Summit 2027!"), "techfest-summit-2027");
  assert.equal(slugify("  AI   &   Web   Meetup "), "ai-web-meetup");
  assert.equal(slugify("---hello---"), "hello");
});

test("toFieldKey normalizes field labels", () => {
  assert.equal(toFieldKey("Full Name"), "full_name");
  assert.equal(toFieldKey("College / University"), "college_university");
  assert.equal(toFieldKey("???", 2), "field_3");
});

test("validateDynamicSubmission validates required, email, phone, options, and custom rules", () => {
  const fields: FormFieldDTO[] = [
    {
      label: "Full Name",
      fieldKey: "full_name",
      fieldType: "short_text",
      required: true,
      placeholder: "",
      options: [],
      validationRules: { minLength: 3 },
      sortOrder: 0,
    },
    {
      label: "Email",
      fieldKey: "email",
      fieldType: "email",
      required: true,
      placeholder: "",
      options: [],
      validationRules: {},
      sortOrder: 1,
    },
    {
      label: "Phone",
      fieldKey: "phone",
      fieldType: "phone",
      required: true,
      placeholder: "",
      options: [],
      validationRules: {},
      sortOrder: 2,
    },
    {
      label: "Age",
      fieldKey: "age",
      fieldType: "number",
      required: false,
      placeholder: "",
      options: [],
      validationRules: { min: 16, max: 99 },
      sortOrder: 3,
    },
    {
      label: "Track",
      fieldKey: "track",
      fieldType: "dropdown",
      required: true,
      placeholder: "",
      options: ["Backend", "Frontend"],
      validationRules: {},
      sortOrder: 4,
    },
  ];

  const badErrors = validateDynamicSubmission(fields, {
    full_name: "Al",
    email: "not-an-email",
    phone: "12",
    age: "12",
    track: "InvalidOption",
  });

  assert.ok(badErrors.full_name);
  assert.ok(badErrors.email);
  assert.ok(badErrors.phone);
  assert.ok(badErrors.age);
  assert.ok(badErrors.track);

  const goodErrors = validateDynamicSubmission(fields, {
    full_name: "Ananya Sharma",
    email: "ananya@example.com",
    phone: "+91 98765 43210",
    age: "21",
    track: "Backend",
  });

  assert.deepEqual(goodErrors, {});
});

test("extractParticipantSummary finds name, email, phone", () => {
  const fields: FormFieldDTO[] = [
    {
      label: "Full Name",
      fieldKey: "full_name",
      fieldType: "short_text",
      required: true,
      placeholder: "",
      options: [],
      validationRules: {},
      sortOrder: 0,
    },
    {
      label: "Email",
      fieldKey: "work_email",
      fieldType: "email",
      required: true,
      placeholder: "",
      options: [],
      validationRules: {},
      sortOrder: 1,
    },
    {
      label: "Mobile",
      fieldKey: "mobile",
      fieldType: "phone",
      required: false,
      placeholder: "",
      options: [],
      validationRules: {},
      sortOrder: 2,
    },
  ];

  const summary = extractParticipantSummary(fields, {
    full_name: "Kabir Verma",
    work_email: "kabir@example.com",
    mobile: "+91 90000 11111",
  });

  assert.equal(summary.name, "Kabir Verma");
  assert.equal(summary.email, "kabir@example.com");
  assert.equal(summary.phone, "+91 90000 11111");
});

test("parseLandingConfig falls back safely on malformed JSON", () => {
  const cfg = parseLandingConfig("{broken-json", {
    name: "Sample Event",
    description: "Event description text",
    venue: "Auditorium",
    contactEmail: "help@example.com",
    contactPhone: "+91 99999 88888",
  });

  assert.equal(cfg.headline, "Sample Event");
  assert.equal(cfg.template, "editorial");
  assert.ok(cfg.sections.length >= 5);
});

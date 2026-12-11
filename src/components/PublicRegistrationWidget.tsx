"use client";

import { CheckCircle2, Download, Mail, Printer, Ticket } from "lucide-react";
import { useState } from "react";
import { FormFieldDTO } from "@/lib/types";
import { validateDynamicSubmission } from "@/lib/validators";

interface TicketItem {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  registeredCount: number;
  remaining: number;
}

interface PublicRegistrationWidgetProps {
  slug: string;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  accentColor: string;
  ticketCategories: TicketItem[];
  formFields: FormFieldDTO[];
  isRegistrationOpen: boolean;
  closedReason: string | null;
  overallRemaining: number | null;
  isPreview?: boolean;
}

interface ConfirmedPass {
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  ticketName: string;
  emailSent: boolean;
  emailInfo: string;
  qrDataUrl: string;
}

export function PublicRegistrationWidget({
  slug,
  eventName,
  eventDate,
  startTime,
  endTime,
  venue,
  accentColor,
  ticketCategories,
  formFields,
  isRegistrationOpen,
  closedReason,
  overallRemaining,
  isPreview = false,
}: PublicRegistrationWidgetProps) {
  const firstAvailable = ticketCategories.find((t) => t.remaining > 0)?.id || ticketCategories[0]?.id || "";
  const [selectedTicketId, setSelectedTicketId] = useState(firstAvailable);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedPass | null>(null);

  function setValue(key: string, val: unknown) {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function toggleCheckboxOption(key: string, option: string) {
    const current = Array.isArray(values[key]) ? (values[key] as string[]) : [];
    const exists = current.includes(option);
    setValue(
      key,
      exists ? current.filter((v) => v !== option) : [...current, option]
    );
  }

  async function handleFileUpload(key: string, file: File) {
    setUploadingField(key);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFieldErrors((prev) => ({
          ...prev,
          [key]: data.error || "Upload failed",
        }));
      } else {
        setValue(key, data.url);
      }
    } catch {
      setFieldErrors((prev) => ({ ...prev, [key]: "Upload failed" }));
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isPreview) return;

    setFormError("");
    const clientErrors = validateDynamicSubmission(formFields, values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    if (!selectedTicketId) {
      setFormError("Please select a ticket category.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCategoryId: selectedTicketId,
          responses: values,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error || "Registration failed");
        return;
      }
      setConfirmed(data.registration);
    } catch {
      setFormError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  }

  function downloadQrPass() {
    if (!confirmed?.qrDataUrl) return;
    const link = document.createElement("a");
    link.href = confirmed.qrDataUrl;
    link.download = `${confirmed.registrationCode}-pass.png`;
    link.click();
  }

  if (confirmed) {
    return (
      <div className="rounded-lg border border-[#e4e4e0] bg-white p-6">
        <div className="flex items-center gap-2 text-[#0d6e4f]">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-sm font-semibold">Registration confirmed</span>
        </div>

        <h3 className="mt-3 text-lg font-semibold text-[#141413]">
          {eventName}
        </h3>
        <p className="mt-1 text-xs text-[#6b6b66]">
          Pass issued for {confirmed.participantName} (
          {confirmed.participantEmail})
        </p>

        <div className="mt-4 rounded-md border border-[#e4e4e0] bg-[#f7f7f5] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6b6b66]">Registration ID</span>
            <span className="font-mono font-semibold text-[#141413]">
              {confirmed.registrationCode}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-[#6b6b66]">Ticket</span>
            <span className="font-medium text-[#141413]">
              {confirmed.ticketName} (Free)
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-[#6b6b66]">When</span>
            <span className="text-[#141413]">
              {new Date(eventDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}{" "}
              · {startTime}–{endTime}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#6b6b66]">Venue</span>
            <span className="truncate text-right text-[#141413]">{venue}</span>
          </div>
        </div>

        {confirmed.qrDataUrl && (
          <div className="mt-4 flex flex-col items-center rounded-md border border-[#e4e4e0] bg-white p-4">
            <img
              src={confirmed.qrDataUrl}
              alt="Ticket QR Code"
              className="h-36 w-36"
            />
            <p className="mt-2 font-mono text-[11px] text-[#6b6b66]">
              Scan at check-in desk
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 rounded-md border border-[#e4e4e0] bg-[#f7f7f5] px-3 py-2 text-[11px] text-[#6b6b66]">
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span>{confirmed.emailInfo}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadQrPass}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#141413] px-3 py-2 text-xs font-medium text-white hover:bg-[#2a2a28]"
          >
            <Download className="h-3.5 w-3.5" />
            Download QR pass
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#e4e4e0] bg-white px-3 py-2 text-xs font-medium text-[#141413] hover:bg-[#f7f7f5]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="register-card" className="rounded-lg border border-[#e4e4e0] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[#f0f0ec] pb-3">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-[#141413]" />
          <h3 className="text-sm font-semibold text-[#141413]">
            Registration
          </h3>
        </div>
        {overallRemaining !== null && (
          <span className="font-mono text-xs text-[#0d6e4f] tabular-nums">
            {overallRemaining} seats left
          </span>
        )}
      </div>

      {!isRegistrationOpen && !isPreview ? (
        <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <p className="font-semibold">Registration unavailable</p>
          <p className="mt-1">
            {closedReason || "Registrations are currently closed."}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Ticket category selection */}
          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Select ticket (Free) *
            </label>
            <div className="mt-2 space-y-2">
              {ticketCategories.map((cat) => {
                const soldOut = cat.remaining <= 0 && !isPreview;
                const selected = selectedTicketId === cat.id;
                return (
                  <label
                    key={cat.id}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-md border p-3 transition-colors ${
                      soldOut
                        ? "cursor-not-allowed border-[#f0f0ec] bg-[#f7f7f5] opacity-60"
                        : selected
                        ? "border-[#141413] bg-[#fafaf8]"
                        : "border-[#e4e4e0] hover:border-[#d0d0c9]"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="ticketCategory"
                        value={cat.id}
                        disabled={soldOut}
                        checked={selected}
                        onChange={() => setSelectedTicketId(cat.id)}
                        className="mt-0.5 accent-[#141413]"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#141413]">
                          {cat.name}
                        </p>
                        {cat.description && (
                          <p className="mt-0.5 text-[11px] text-[#6b6b66]">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[#6b6b66] tabular-nums">
                      {soldOut ? "Sold out" : `${cat.remaining} left`}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Dynamic form fields */}
          <div className="space-y-3 border-t border-[#f0f0ec] pt-4">
            {formFields.map((field) => {
              const err = fieldErrors[field.fieldKey];
              const val = values[field.fieldKey];

              return (
                <div key={field.fieldKey}>
                  <label className="block text-xs font-medium text-[#141413]">
                    {field.label}
                    {field.required && (
                      <span className="ml-0.5 text-red-600">*</span>
                    )}
                  </label>

                  {field.fieldType === "long_text" ? (
                    <textarea
                      rows={3}
                      value={typeof val === "string" ? val : ""}
                      onChange={(e) => setValue(field.fieldKey, e.target.value)}
                      placeholder={field.placeholder}
                      className="mt-1 w-full rounded-md border border-[#e4e4e0] p-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                  ) : field.fieldType === "dropdown" ? (
                    <select
                      value={typeof val === "string" ? val : ""}
                      onChange={(e) => setValue(field.fieldKey, e.target.value)}
                      className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] bg-white px-2.5 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    >
                      <option value="">Select an option</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.fieldType === "radio" ? (
                    <div className="mt-1.5 space-y-1.5">
                      {field.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2 text-xs text-[#141413]"
                        >
                          <input
                            type="radio"
                            name={`field_${field.fieldKey}`}
                            value={opt}
                            checked={val === opt}
                            onChange={() => setValue(field.fieldKey, opt)}
                            className="accent-[#141413]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  ) : field.fieldType === "checkbox" ? (
                    <div className="mt-1.5 space-y-1.5">
                      {field.options.map((opt) => {
                        const checked =
                          Array.isArray(val) && val.includes(opt);
                        return (
                          <label
                            key={opt}
                            className="flex items-center gap-2 text-xs text-[#141413]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleCheckboxOption(field.fieldKey, opt)
                              }
                              className="accent-[#141413]"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : field.fieldType === "file" ? (
                    <div className="mt-1">
                      <input
                        type="file"
                        disabled={isPreview || uploadingField === field.fieldKey}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(field.fieldKey, f);
                        }}
                        className="block w-full text-xs text-[#6b6b66] file:mr-3 file:rounded file:border file:border-[#e4e4e0] file:bg-[#f7f7f5] file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-[#141413]"
                      />
                      {typeof val === "string" && val && (
                        <p className="mt-1 font-mono text-[11px] text-[#0d6e4f]">
                          Uploaded: {val}
                        </p>
                      )}
                    </div>
                  ) : (
                    <input
                      type={
                        field.fieldType === "email"
                          ? "email"
                          : field.fieldType === "phone"
                          ? "tel"
                          : field.fieldType === "number"
                          ? "number"
                          : field.fieldType === "date"
                          ? "date"
                          : "text"
                      }
                      value={typeof val === "string" ? val : ""}
                      onChange={(e) => setValue(field.fieldKey, e.target.value)}
                      placeholder={field.placeholder}
                      className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
                    />
                  )}

                  {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
                </div>
              );
            })}
          </div>

          {formError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isPreview}
            style={{ backgroundColor: accentColor || "#0d6e4f" }}
            className="h-10 w-full rounded-md text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isPreview
              ? "Preview mode (registration disabled)"
              : submitting
              ? "Completing registration..."
              : "Complete free registration"}
          </button>
        </form>
      )}
    </div>
  );
}

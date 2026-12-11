"use client";

import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { FieldType, FormFieldDTO } from "@/lib/types";
import { toFieldKey } from "@/lib/validators";

interface FormBuilderProps {
  eventId: string;
  initialFields: FormFieldDTO[];
  onSaved: (fields: FormFieldDTO[]) => void;
}

const FIELD_TYPE_OPTIONS: Array<{ value: FieldType; label: string }> = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio buttons" },
  { value: "checkbox", label: "Checkboxes" },
  { value: "date", label: "Date" },
  { value: "file", label: "File upload (Bonus)" },
];

const QUICK_PRESETS: Array<{
  label: string;
  fieldType: FieldType;
  required: boolean;
  options?: string[];
}> = [
  { label: "College / University", fieldType: "short_text", required: false },
  { label: "Course / Branch", fieldType: "short_text", required: false },
  {
    label: "Year of Study",
    fieldType: "dropdown",
    required: false,
    options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgrad"],
  },
  { label: "Company", fieldType: "short_text", required: false },
  { label: "Designation", fieldType: "short_text", required: false },
  { label: "Age", fieldType: "number", required: false },
  {
    label: "Gender",
    fieldType: "radio",
    required: false,
    options: ["Female", "Male", "Non-binary", "Prefer not to say"],
  },
  { label: "Address", fieldType: "long_text", required: false },
];

export function FormBuilder({
  eventId,
  initialFields,
  onSaved,
}: FormBuilderProps) {
  const [fields, setFields] = useState<FormFieldDTO[]>(initialFields);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function addField(preset?: (typeof QUICK_PRESETS)[number]) {
    const label = preset?.label || "Custom Field";
    setFields((prev) => [
      ...prev,
      {
        label,
        fieldKey: toFieldKey(label, prev.length),
        fieldType: preset?.fieldType || "short_text",
        required: preset?.required ?? false,
        placeholder: "",
        options: preset?.options || [],
        validationRules: {},
        sortOrder: prev.length,
      },
    ]);
  }

  function updateField(index: number, patch: Partial<FormFieldDTO>) {
    setFields((prev) =>
      prev.map((f, i) => {
        if (i !== index) return f;
        const next = { ...f, ...patch };
        if (patch.label !== undefined && !f.id) {
          next.fieldKey = toFieldKey(patch.label, index);
        }
        return next;
      })
    );
  }

  function moveField(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setFields(next);
  }

  function removeField(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}/form-fields`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save form fields");
        return;
      }
      setFields(data.formFields);
      onSaved(data.formFields);
      setMessage("Registration form saved.");
    } catch {
      setError("Network error while saving form.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e4e4e0] bg-white px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">
              Dynamic registration form
            </h2>
            <p className="text-[11px] text-[#6b6b66]">
              Configure what participants fill out on the public event page.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addField()}
              className="inline-flex items-center gap-1 rounded-md border border-[#e4e4e0] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#f7f7f5]"
            >
              <Plus className="h-3.5 w-3.5" /> Add field
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a28] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save form"}
            </button>
          </div>
        </div>

        {/* Quick presets */}
        <div className="rounded-lg border border-[#e4e4e0] bg-white p-3.5">
          <p className="text-[11px] font-medium text-[#6b6b66]">
            Quick add common fields:
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => addField(preset)}
                className="rounded border border-[#e4e4e0] bg-[#fafaf8] px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:border-[#141413]"
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {fields.map((field, idx) => {
            const hasOptions =
              field.fieldType === "dropdown" ||
              field.fieldType === "radio" ||
              field.fieldType === "checkbox";
            const isText =
              field.fieldType === "short_text" ||
              field.fieldType === "long_text";
            const isNum = field.fieldType === "number";

            return (
              <div
                key={`${field.fieldKey}-${idx}`}
                className="rounded-lg border border-[#e4e4e0] bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#6b6b66]">
                    #{idx + 1} · key: {field.fieldKey}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveField(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-[#6b6b66] hover:text-[#141413] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                      className="p-1 text-[#6b6b66] hover:text-[#141413] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeField(idx)}
                      disabled={fields.length <= 1}
                      className="p-1 text-[#6b6b66] hover:text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#6b6b66]">
                      Field label
                    </label>
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) =>
                        updateField(idx, { label: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6b6b66]">
                      Type
                    </label>
                    <select
                      value={field.fieldType}
                      onChange={(e) =>
                        updateField(idx, {
                          fieldType: e.target.value as FieldType,
                        })
                      }
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
                    >
                      {FIELD_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#6b6b66]">
                      Placeholder (optional)
                    </label>
                    <input
                      type="text"
                      value={field.placeholder || ""}
                      onChange={(e) =>
                        updateField(idx, { placeholder: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#141413]">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) =>
                          updateField(idx, { required: e.target.checked })
                        }
                        className="accent-[#141413]"
                      />
                      Mandatory field
                    </label>
                  </div>
                </div>

                {hasOptions && (
                  <div className="rounded border border-[#e4e4e0] bg-[#fafaf8] p-3">
                    <label className="block text-[11px] font-medium text-[#141413]">
                      Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={field.options.join(", ")}
                      onChange={(e) =>
                        updateField(idx, {
                          options: e.target.value
                            .split(",")
                            .map((s) => s.trimStart()),
                        })
                      }
                      placeholder="Option A, Option B, Option C"
                      className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-white px-2.5 text-xs"
                    />
                  </div>
                )}

                {isText && (
                  <div className="grid grid-cols-2 gap-3 border-t border-[#f0f0ec] pt-2">
                    <div>
                      <label className="block text-[11px] text-[#6b6b66]">
                        Min length (optional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={field.validationRules?.minLength ?? ""}
                        onChange={(e) =>
                          updateField(idx, {
                            validationRules: {
                              ...field.validationRules,
                              minLength: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            },
                          })
                        }
                        className="mt-1 h-7 w-full rounded border border-[#e4e4e0] px-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6b6b66]">
                        Max length (optional)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={field.validationRules?.maxLength ?? ""}
                        onChange={(e) =>
                          updateField(idx, {
                            validationRules: {
                              ...field.validationRules,
                              maxLength: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            },
                          })
                        }
                        className="mt-1 h-7 w-full rounded border border-[#e4e4e0] px-2 text-xs"
                      />
                    </div>
                  </div>
                )}

                {isNum && (
                  <div className="grid grid-cols-2 gap-3 border-t border-[#f0f0ec] pt-2">
                    <div>
                      <label className="block text-[11px] text-[#6b6b66]">
                        Min value (optional)
                      </label>
                      <input
                        type="number"
                        value={field.validationRules?.min ?? ""}
                        onChange={(e) =>
                          updateField(idx, {
                            validationRules: {
                              ...field.validationRules,
                              min: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            },
                          })
                        }
                        className="mt-1 h-7 w-full rounded border border-[#e4e4e0] px-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6b6b66]">
                        Max value (optional)
                      </label>
                      <input
                        type="number"
                        value={field.validationRules?.max ?? ""}
                        onChange={(e) =>
                          updateField(idx, {
                            validationRules: {
                              ...field.validationRules,
                              max: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            },
                          })
                        }
                        className="mt-1 h-7 w-full rounded border border-[#e4e4e0] px-2 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Form Preview */}
      <div className="lg:col-span-5">
        <div className="sticky top-20 rounded-lg border border-[#e4e4e0] bg-white p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6b6b66]">
            Form preview
          </p>
          <div className="mt-4 space-y-3">
            {fields.map((f, idx) => (
              <div key={idx}>
                <label className="block text-xs font-medium text-[#141413]">
                  {f.label}
                  {f.required && <span className="ml-0.5 text-red-600">*</span>}
                </label>
                {f.fieldType === "long_text" ? (
                  <textarea
                    disabled
                    rows={2}
                    placeholder={f.placeholder}
                    className="mt-1 w-full rounded border border-[#e4e4e0] bg-[#fafaf8] p-2 text-xs"
                  />
                ) : f.fieldType === "dropdown" ? (
                  <select
                    disabled
                    className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-[#fafaf8] px-2 text-xs"
                  >
                    <option>Select an option</option>
                    {f.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : f.fieldType === "radio" || f.fieldType === "checkbox" ? (
                  <div className="mt-1 space-y-1">
                    {f.options.map((o) => (
                      <div key={o} className="flex items-center gap-2 text-xs">
                        <input
                          type={f.fieldType}
                          disabled
                          className="accent-[#141413]"
                        />
                        <span>{o}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <input
                    disabled
                    type={f.fieldType === "date" ? "date" : "text"}
                    placeholder={f.placeholder || f.fieldType}
                    className="mt-1 h-8 w-full rounded border border-[#e4e4e0] bg-[#fafaf8] px-2.5 text-xs"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

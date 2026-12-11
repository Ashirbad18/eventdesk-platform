"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { FileUploadField } from "@/components/FileUploadField";
import { LandingPageRenderer } from "@/components/LandingPageRenderer";
import {
  SECTION_LABELS,
  createDefaultSection,
} from "@/lib/landing-defaults";
import { PublicEventData } from "@/lib/public-event";
import {
  FaqItem,
  LandingConfig,
  LandingFont,
  LandingSection,
  LandingSectionType,
  LandingTemplate,
  ScheduleItem,
  SpeakerItem,
  SponsorItem,
  SurfaceTint,
} from "@/lib/types";

interface LandingPageBuilderProps {
  eventId: string;
  previewBaseEvent: PublicEventData;
  initialConfig: LandingConfig;
  onSaved: (config: LandingConfig) => void;
}

const ACCENT_PRESETS = [
  { label: "Forest", value: "#0D6E4F" },
  { label: "Ink", value: "#141413" },
  { label: "Cobalt", value: "#1D4ED8" },
  { label: "Amber", value: "#B45309" },
  { label: "Crimson", value: "#BE123C" },
];

export function LandingPageBuilder({
  eventId,
  previewBaseEvent,
  initialConfig,
  onSaved,
}: LandingPageBuilderProps) {
  const [config, setConfig] = useState<LandingConfig>(initialConfig);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    initialConfig.sections[0]?.id || ""
  );
  const [previewWidth, setPreviewWidth] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [newSectionType, setNewSectionType] =
    useState<LandingSectionType>("about");

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ landingConfig: config }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save landing page");
        return;
      }
      onSaved(config);
      setMessage("Landing page saved.");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  function moveSection(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= config.sections.length) return;
    const next = [...config.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setConfig({ ...config, sections: next });
  }

  function handleDrop(dropIndex: number) {
    if (dragIndex === null || dragIndex === dropIndex) return;
    const next = [...config.sections];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    setConfig({ ...config, sections: next });
    setDragIndex(null);
  }

  function updateSection(id: string, updater: (s: LandingSection) => LandingSection) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? updater(s) : s)),
    }));
  }

  function addSection() {
    const created = createDefaultSection(newSectionType);
    setConfig((prev) => ({
      ...prev,
      sections: [...prev.sections, created],
    }));
    setActiveSectionId(created.id);
  }

  function removeSection(id: string) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
  }

  const previewEvent: PublicEventData = {
    ...previewBaseEvent,
    landingConfig: config,
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Editor Panel */}
      <div className="space-y-5 lg:col-span-5">
        <div className="flex items-center justify-between rounded-lg border border-[#e4e4e0] bg-white px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">
              Landing page builder
            </h2>
            <p className="text-[11px] text-[#6b6b66]">
              Changes update the live preview immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a28] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save page"}
          </button>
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

        {/* Layout & Theme */}
        <section className="rounded-lg border border-[#e4e4e0] bg-white p-4 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
            Layout & appearance
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Template
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(
                [
                  ["editorial", "Editorial", "Top banner + stacked header"],
                  ["split", "Split header", "Two-column hero layout"],
                ] as [LandingTemplate, string, string][]
              ).map(([val, title, desc]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setConfig({ ...config, template: val })}
                  className={`rounded-md border p-2.5 text-left transition-colors ${
                    config.template === val
                      ? "border-[#141413] bg-[#fafaf8]"
                      : "border-[#e4e4e0] hover:border-[#d0d0c9]"
                  }`}
                >
                  <p className="text-xs font-semibold text-[#141413]">{title}</p>
                  <p className="text-[11px] text-[#6b6b66]">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Surface tint
              </label>
              <select
                value={config.surfaceTint}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    surfaceTint: e.target.value as SurfaceTint,
                  })
                }
                className="mt-1 h-8 w-full rounded-md border border-[#e4e4e0] bg-white px-2 text-xs"
              >
                <option value="paper">Warm paper</option>
                <option value="white">Pure white</option>
                <option value="slate">Cool slate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#141413]">
                Typography
              </label>
              <select
                value={config.fontStyle}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    fontStyle: e.target.value as LandingFont,
                  })
                }
                className="mt-1 h-8 w-full rounded-md border border-[#e4e4e0] bg-white px-2 text-xs"
              >
                <option value="sans">Modern Sans</option>
                <option value="serif">Editorial Serif</option>
                <option value="mono">Technical Mono</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Accent color
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    setConfig({ ...config, accentColor: preset.value })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] ${
                    config.accentColor === preset.value
                      ? "border-[#141413] font-medium"
                      : "border-[#e4e4e0]"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: preset.value }}
                  />
                  {preset.label}
                </button>
              ))}
              <input
                type="color"
                value={config.accentColor}
                onChange={(e) =>
                  setConfig({ ...config, accentColor: e.target.value })
                }
                className="h-7 w-9 cursor-pointer rounded border border-[#e4e4e0] bg-white p-0.5"
              />
            </div>
          </div>
        </section>

        {/* Hero Copy & Highlights */}
        <section className="rounded-lg border border-[#e4e4e0] bg-white p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
            Hero & highlights
          </h3>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Page heading
            </label>
            <input
              type="text"
              value={config.headline}
              onChange={(e) =>
                setConfig({ ...config, headline: e.target.value })
              }
              className="mt-1 h-9 w-full rounded-md border border-[#e4e4e0] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#141413]">
              Subheadline
            </label>
            <textarea
              rows={2}
              value={config.subheadline}
              onChange={(e) =>
                setConfig({ ...config, subheadline: e.target.value })
              }
              className="mt-1 w-full rounded-md border border-[#e4e4e0] p-2.5 text-sm"
            />
          </div>

          <FileUploadField
            label="Custom hero banner"
            value={config.heroImageUrl}
            onChange={(url) => setConfig({ ...config, heroImageUrl: url })}
          />

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#141413]">
                Highlights
              </label>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    highlights: [...config.highlights, "New highlight"],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0d6e4f] hover:underline"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="mt-1.5 space-y-1.5">
              {config.highlights.map((h, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={h}
                    onChange={(e) => {
                      const next = [...config.highlights];
                      next[i] = e.target.value;
                      setConfig({ ...config, highlights: next });
                    }}
                    className="h-8 flex-1 rounded border border-[#e4e4e0] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({
                        ...config,
                        highlights: config.highlights.filter(
                          (_, idx) => idx !== i
                        ),
                      })
                    }
                    className="p-1.5 text-[#6b6b66] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sections Manager */}
        <section className="rounded-lg border border-[#e4e4e0] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6b66]">
              Page sections (drag or reorder)
            </h3>
            <div className="flex items-center gap-1.5">
              <select
                value={newSectionType}
                onChange={(e) =>
                  setNewSectionType(e.target.value as LandingSectionType)
                }
                className="h-7 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              >
                {Object.entries(SECTION_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex h-7 items-center gap-1 rounded bg-[#141413] px-2.5 text-xs font-medium text-white"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {config.sections.map((sec, idx) => {
              const isOpen = activeSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(idx)}
                  className="rounded-md border border-[#e4e4e0] bg-[#fafaf8]"
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSectionId(isOpen ? "" : sec.id)
                      }
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-[#9a9a94]" />
                      <span className="truncate text-xs font-semibold text-[#141413]">
                        {sec.title}
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#6b6b66]">
                        {sec.type}
                      </span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="p-1 text-[#6b6b66] hover:text-[#141413] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === config.sections.length - 1}
                        title="Move down"
                        className="p-1 text-[#6b6b66] hover:text-[#141413] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(sec.id, (s) => ({
                            ...s,
                            enabled: !s.enabled,
                          }))
                        }
                        title={sec.enabled ? "Hide section" : "Show section"}
                        className="p-1 text-[#6b6b66] hover:text-[#141413]"
                      >
                        {sec.enabled ? (
                          <Eye className="h-3.5 w-3.5 text-[#0d6e4f]" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(sec.id)}
                        title="Remove section"
                        className="p-1 text-[#6b6b66] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-3 border-t border-[#e4e4e0] bg-white p-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#6b6b66]">
                          Section heading
                        </label>
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) =>
                            updateSection(sec.id, (s) => ({
                              ...s,
                              title: e.target.value,
                            }))
                          }
                          className="mt-1 h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
                        />
                      </div>

                      <SectionContentEditor
                        section={sec}
                        onChange={(updated) =>
                          updateSection(sec.id, () => updated)
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Live Preview */}
      <div className="lg:col-span-7">
        <div className="sticky top-20 rounded-lg border border-[#e4e4e0] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#e4e4e0] bg-[#f7f7f5] px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#0d6e4f]" />
              <span className="font-mono text-[11px] text-[#6b6b66]">
                Live preview · /event/{previewBaseEvent.slug}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPreviewWidth("desktop")}
                className={`rounded p-1 ${
                  previewWidth === "desktop"
                    ? "bg-white text-[#141413] shadow-xs"
                    : "text-[#6b6b66]"
                }`}
                title="Desktop preview"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewWidth("mobile")}
                className={`rounded p-1 ${
                  previewWidth === "mobile"
                    ? "bg-white text-[#141413] shadow-xs"
                    : "text-[#6b6b66]"
                }`}
                title="Mobile preview"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-[78vh] overflow-y-auto bg-[#ecece8] p-3">
            <div
              className={`mx-auto overflow-hidden rounded border border-[#e4e4e0] shadow-xs transition-all ${
                previewWidth === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
            >
              <LandingPageRenderer event={previewEvent} isPreview={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionContentEditor({
  section,
  onChange,
}: {
  section: LandingSection;
  onChange: (updated: LandingSection) => void;
}) {
  if (section.type === "about") {
    return (
      <textarea
        rows={4}
        value={section.data.content || ""}
        onChange={(e) =>
          onChange({
            ...section,
            data: { ...section.data, content: e.target.value },
          })
        }
        className="w-full rounded border border-[#e4e4e0] p-2 text-xs"
      />
    );
  }

  if (section.type === "venue") {
    return (
      <div className="space-y-2">
        <input
          type="text"
          value={section.data.addressNote || ""}
          onChange={(e) =>
            onChange({
              ...section,
              data: { ...section.data, addressNote: e.target.value },
            })
          }
          placeholder="Room / Hall / Entry instructions"
          className="h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
        />
        <input
          type="text"
          value={section.data.mapHint || ""}
          onChange={(e) =>
            onChange({
              ...section,
              data: { ...section.data, mapHint: e.target.value },
            })
          }
          placeholder="Transit, parking, or online check-in note"
          className="h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
        />
      </div>
    );
  }

  if (section.type === "contact") {
    return (
      <div className="space-y-2">
        <input
          type="email"
          value={section.data.email || ""}
          onChange={(e) =>
            onChange({
              ...section,
              data: { ...section.data, email: e.target.value },
            })
          }
          placeholder="Contact email"
          className="h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
        />
        <input
          type="text"
          value={section.data.phone || ""}
          onChange={(e) =>
            onChange({
              ...section,
              data: { ...section.data, phone: e.target.value },
            })
          }
          placeholder="Contact phone"
          className="h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
        />
        <input
          type="text"
          value={section.data.note || ""}
          onChange={(e) =>
            onChange({
              ...section,
              data: { ...section.data, note: e.target.value },
            })
          }
          placeholder="Additional contact note"
          className="h-8 w-full rounded border border-[#e4e4e0] px-2.5 text-xs"
        />
      </div>
    );
  }

  if (section.type === "schedule") {
    const items = (section.data.items as ScheduleItem[]) || [];
    return (
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="space-y-1.5 rounded border border-[#e4e4e0] bg-[#fafaf8] p-2"
          >
            <div className="flex gap-1.5">
              <input
                type="text"
                value={item.time}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, time: e.target.value };
                  onChange({ ...section, data: { ...section.data, items: next } });
                }}
                placeholder="10:00 AM"
                className="h-7 w-24 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              />
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, title: e.target.value };
                  onChange({ ...section, data: { ...section.data, items: next } });
                }}
                placeholder="Session title"
                className="h-7 flex-1 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    data: {
                      ...section.data,
                      items: items.filter((_, i) => i !== idx),
                    },
                  })
                }
                className="p-1 text-[#6b6b66] hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={item.speaker}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, speaker: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Speaker"
              className="h-7 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
            <input
              type="text"
              value={item.description}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...item, description: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Short summary"
              className="h-7 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...section,
              data: {
                ...section.data,
                items: [
                  ...items,
                  {
                    time: "01:00 PM",
                    title: "New Session",
                    speaker: "",
                    description: "",
                  },
                ],
              },
            })
          }
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6e4f]"
        >
          <Plus className="h-3.5 w-3.5" /> Add slot
        </button>
      </div>
    );
  }

  if (section.type === "speakers") {
    const items = (section.data.items as SpeakerItem[]) || [];
    return (
      <div className="space-y-2">
        {items.map((sp, idx) => (
          <div
            key={idx}
            className="space-y-1.5 rounded border border-[#e4e4e0] bg-[#fafaf8] p-2"
          >
            <div className="flex gap-1.5">
              <input
                type="text"
                value={sp.name}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...sp, name: e.target.value };
                  onChange({ ...section, data: { ...section.data, items: next } });
                }}
                placeholder="Speaker name"
                className="h-7 flex-1 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    data: {
                      ...section.data,
                      items: items.filter((_, i) => i !== idx),
                    },
                  })
                }
                className="p-1 text-[#6b6b66] hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={sp.role}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...sp, role: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Role / Organization"
              className="h-7 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
            <input
              type="text"
              value={sp.bio}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...sp, bio: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Short bio"
              className="h-7 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
            <FileUploadField
              label="Photo (optional)"
              value={sp.photoUrl}
              onChange={(url) => {
                const next = [...items];
                next[idx] = { ...sp, photoUrl: url };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...section,
              data: {
                ...section.data,
                items: [
                  ...items,
                  { name: "New Speaker", role: "", bio: "", photoUrl: "" },
                ],
              },
            })
          }
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6e4f]"
        >
          <Plus className="h-3.5 w-3.5" /> Add speaker
        </button>
      </div>
    );
  }

  if (section.type === "sponsors") {
    const items = (section.data.items as SponsorItem[]) || [];
    return (
      <div className="space-y-2">
        {items.map((sp, idx) => (
          <div
            key={idx}
            className="space-y-1.5 rounded border border-[#e4e4e0] bg-[#fafaf8] p-2"
          >
            <div className="flex gap-1.5">
              <input
                type="text"
                value={sp.name}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...sp, name: e.target.value };
                  onChange({ ...section, data: { ...section.data, items: next } });
                }}
                placeholder="Sponsor name"
                className="h-7 flex-1 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              />
              <input
                type="text"
                value={sp.tier}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...sp, tier: e.target.value };
                  onChange({ ...section, data: { ...section.data, items: next } });
                }}
                placeholder="Tier"
                className="h-7 w-28 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...section,
                    data: {
                      ...section.data,
                      items: items.filter((_, i) => i !== idx),
                    },
                  })
                }
                className="p-1 text-[#6b6b66] hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="url"
              value={sp.website}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...sp, website: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Website URL"
              className="h-7 w-full rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...section,
              data: {
                ...section.data,
                items: [
                  ...items,
                  { name: "New Sponsor", tier: "Partner", logoUrl: "", website: "" },
                ],
              },
            })
          }
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6e4f]"
        >
          <Plus className="h-3.5 w-3.5" /> Add sponsor
        </button>
      </div>
    );
  }

  // FAQs
  const items = (section.data.items as FaqItem[]) || [];
  return (
    <div className="space-y-2">
      {items.map((faq, idx) => (
        <div
          key={idx}
          className="space-y-1.5 rounded border border-[#e4e4e0] bg-[#fafaf8] p-2"
        >
          <div className="flex gap-1.5">
            <input
              type="text"
              value={faq.question}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...faq, question: e.target.value };
                onChange({ ...section, data: { ...section.data, items: next } });
              }}
              placeholder="Question"
              className="h-7 flex-1 rounded border border-[#e4e4e0] bg-white px-2 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...section,
                  data: {
                    ...section.data,
                    items: items.filter((_, i) => i !== idx),
                  },
                })
              }
              className="p-1 text-[#6b6b66] hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            rows={2}
            value={faq.answer}
            onChange={(e) => {
              const next = [...items];
              next[idx] = { ...faq, answer: e.target.value };
              onChange({ ...section, data: { ...section.data, items: next } });
            }}
            placeholder="Answer"
            className="w-full rounded border border-[#e4e4e0] bg-white p-2 text-xs"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            ...section,
            data: {
              ...section.data,
              items: [...items, { question: "", answer: "" }],
            },
          })
        }
        className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6e4f]"
      >
        <Plus className="h-3.5 w-3.5" /> Add FAQ
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { buildBasePrompt, DEFAULT_NEGATIVE_PROMPT } from "@/lib/prompts";
import { DEFAULT_CHECKPOINT } from "@/lib/constants";

export interface InfluencerFormData {
  name: string;
  age: string;
  ethnicity: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeColor: string;
  bodyType: string;
  bio: string;
  basePrompt: string;
  negativePrompt: string;
  seed: string;
  modelName: string;
}

interface InfluencerFormProps {
  initial?: Partial<InfluencerFormData>;
  stylePresets?: Array<{ id: string; name: string }>;
  selectedStyleIds?: string[];
  onSubmit: (data: InfluencerFormData, styleIds: string[]) => Promise<void>;
  submitLabel?: string;
}

const defaultData: InfluencerFormData = {
  name: "",
  age: "",
  ethnicity: "",
  skinTone: "",
  hairStyle: "",
  hairColor: "",
  eyeColor: "",
  bodyType: "",
  bio: "",
  basePrompt: "",
  negativePrompt: DEFAULT_NEGATIVE_PROMPT,
  seed: String(Math.floor(Math.random() * 999999)),
  modelName: DEFAULT_CHECKPOINT,
};

export default function InfluencerForm({
  initial,
  stylePresets = [],
  selectedStyleIds: initialStyleIds = [],
  onSubmit,
  submitLabel = "Create Influencer",
}: InfluencerFormProps) {
  const [form, setForm] = useState<InfluencerFormData>({
    ...defaultData,
    ...initial,
  });
  const [styleIds, setStyleIds] = useState<string[]>(initialStyleIds);
  const [autoPrompt, setAutoPrompt] = useState(!initial?.basePrompt);
  const [loading, setLoading] = useState(false);

  const update = (field: keyof InfluencerFormData, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (autoPrompt && ["name", "ethnicity", "skinTone", "hairStyle", "hairColor", "eyeColor", "bodyType"].includes(field)) {
        next.basePrompt = buildBasePrompt({
          name: next.name || "influencer",
          ethnicity: next.ethnicity,
          skinTone: next.skinTone,
          hairStyle: next.hairStyle,
          hairColor: next.hairColor,
          eyeColor: next.eyeColor,
          bodyType: next.bodyType,
        });
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form, styleIds);
    } finally {
      setLoading(false);
    }
  };

  const fields: Array<{ key: keyof InfluencerFormData; label: string; type?: string; rows?: number }> = [
    { key: "name", label: "Name *" },
    { key: "age", label: "Age", type: "number" },
    { key: "ethnicity", label: "Ethnicity / Vibe" },
    { key: "skinTone", label: "Skin Tone" },
    { key: "hairStyle", label: "Hair Style" },
    { key: "hairColor", label: "Hair Color" },
    { key: "eyeColor", label: "Eye Color" },
    { key: "bodyType", label: "Body Type" },
    { key: "bio", label: "Personality / Bio", rows: 3 },
    { key: "basePrompt", label: "Base Prompt (consistency)", rows: 3 },
    { key: "negativePrompt", label: "Negative Prompt", rows: 2 },
    { key: "seed", label: "Fixed Seed (never change for consistency)", type: "number" },
    { key: "modelName", label: "Model Checkpoint Name" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        {fields.slice(0, 8).map(({ key, label, type, rows }) => (
          <div key={key} className={rows ? "md:col-span-2" : ""}>
            <label className="block text-sm text-luxury-muted mb-1">{label}</label>
            {rows ? (
              <textarea
                className="input-luxury resize-none"
                rows={rows}
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
              />
            ) : (
              <input
                type={type || "text"}
                className="input-luxury"
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
                required={key === "name"}
              />
            )}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm text-luxury-muted">Base Prompt</label>
          <label className="flex items-center gap-2 text-sm text-luxury-muted cursor-pointer">
            <input
              type="checkbox"
              checked={autoPrompt}
              onChange={(e) => setAutoPrompt(e.target.checked)}
              className="accent-luxury-gold"
            />
            Auto-generate from attributes
          </label>
        </div>
        {fields.slice(8).map(({ key, label, type, rows }) => (
          <div key={key}>
            <label className="block text-sm text-luxury-muted mb-1">{label}</label>
            {rows ? (
              <textarea
                className="input-luxury resize-none font-mono text-sm"
                rows={rows}
                value={form[key]}
                onChange={(e) => {
                  setAutoPrompt(false);
                  update(key, e.target.value);
                }}
                disabled={autoPrompt && key === "basePrompt"}
              />
            ) : (
              <input
                type={type || "text"}
                className="input-luxury font-mono text-sm"
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      {stylePresets.length > 0 && (
        <div>
          <label className="block text-sm text-luxury-muted mb-2">Style Presets</label>
          <div className="flex flex-wrap gap-2">
            {stylePresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  setStyleIds((prev) =>
                    prev.includes(preset.id)
                      ? prev.filter((id) => id !== preset.id)
                      : [...prev, preset.id]
                  )
                }
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  styleIds.includes(preset.id)
                    ? "bg-luxury-gold text-black border-luxury-gold"
                    : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-gold w-full md:w-auto">
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Wifi, WifiOff, Save } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Settings {
  comfyUiUrl: string;
  defaultModel: string;
  imageWidth: number;
  imageHeight: number;
  steps: number;
  cfgScale: number;
  samplerName: string;
  scheduler: string;
  denoiseStrength: number;
  comfyUiConnected?: boolean;
  availableModels?: string[];
}

const SIZE_OPTIONS = [
  { label: "512×512", width: 512, height: 512 },
  { label: "768×768", width: 768, height: 768 },
  { label: "1024×1024", width: 1024, height: 1024 },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = () =>
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => setSettings(data));

  useEffect(() => {
    loadSettings().finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const updated = await res.json();
      const connected = await fetch("/api/settings")
        .then((r) => r.json())
        .then((d) => d.comfyUiConnected);
      setSettings({ ...updated, comfyUiConnected: connected });
      toast.success("Settings saved");
    } else {
      toast.error("Failed to save settings");
    }
    setSaving(false);
  };

  const setSize = (width: number, height: number) => {
    setSettings((s) => (s ? { ...s, imageWidth: width, imageHeight: height } : s));
  };

  const modelOptions =
    settings?.availableModels && settings.availableModels.length > 0
      ? settings.availableModels
      : settings?.defaultModel
        ? [settings.defaultModel]
        : [];

  if (loading || !settings) return <LoadingSpinner />;

  return (
    <div className="space-y-8 pt-12 lg:pt-0 max-w-2xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-gradient-gold">
          Settings
        </h1>
        <p className="text-luxury-muted mt-2">Configure ComfyUI and generation defaults</p>
      </div>

      <div className="card-luxury p-4 flex items-center gap-3">
        {settings.comfyUiConnected ? (
          <>
            <Wifi className="text-green-400" size={20} />
            <span className="text-green-400">ComfyUI Connected</span>
          </>
        ) : (
          <>
            <WifiOff className="text-red-400" size={20} />
            <span className="text-red-400">ComfyUI Offline — start ComfyUI to generate images</span>
          </>
        )}
      </div>

      <form onSubmit={handleSave} className="card-luxury p-6 space-y-6">
        <div>
          <label className="block text-sm text-luxury-muted mb-1">ComfyUI API URL</label>
          <input
            className="input-luxury"
            value={settings.comfyUiUrl}
            onChange={(e) =>
              setSettings({ ...settings, comfyUiUrl: e.target.value })
            }
            placeholder="http://127.0.0.1:8188"
          />
        </div>

        <div>
          <label className="block text-sm text-luxury-muted mb-1">Default Model</label>
          {modelOptions.length > 0 ? (
            <select
              className="input-luxury"
              value={
                modelOptions.includes(settings.defaultModel)
                  ? settings.defaultModel
                  : modelOptions[0]
              }
              onChange={(e) =>
                setSettings({ ...settings, defaultModel: e.target.value })
              }
            >
              {modelOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-amber-200 text-sm">
              Start ComfyUI to load available models from your checkpoints folder.
            </p>
          )}
          <p className="text-xs text-luxury-muted mt-1">
            Loaded live from ComfyUI — must exist in ~/ComfyUI/models/checkpoints/
          </p>
        </div>

        <div>
          <label className="block text-sm text-luxury-muted mb-2">Image Size</label>
          <div className="flex gap-2">
            {SIZE_OPTIONS.map(({ label, width, height }) => (
              <button
                key={label}
                type="button"
                onClick={() => setSize(width, height)}
                className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                  settings.imageWidth === width
                    ? "bg-luxury-gold text-black border-luxury-gold"
                    : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-luxury-muted mb-1">Sampler</label>
            <input
              className="input-luxury bg-luxury-dark/50"
              value="DPM++ 2M Karras"
              readOnly
              disabled
            />
            <p className="text-xs text-luxury-muted mt-1">
              Workflow uses dpmpp_2m + karras scheduler
            </p>
          </div>
          <div>
            <label className="block text-sm text-luxury-muted mb-1">Scheduler</label>
            <input
              className="input-luxury bg-luxury-dark/50"
              value="Karras"
              readOnly
              disabled
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-luxury-muted mb-1">
            Default Denoise Strength (img2img)
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={0.3}
              max={0.9}
              step={0.05}
              className="flex-1 accent-luxury-gold"
              value={settings.denoiseStrength ?? 0.65}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  denoiseStrength: parseFloat(e.target.value),
                })
              }
            />
            <span className="text-luxury-gold font-mono w-12 text-right">
              {(settings.denoiseStrength ?? 0.65).toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-luxury-muted mt-1">
            0.65 = 65% new generation, 35% keeps reference. Used when a reference image exists.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-luxury-muted mb-1">Steps</label>
            <input
              type="number"
              className="input-luxury"
              value={settings.steps}
              onChange={(e) =>
                setSettings({ ...settings, steps: parseInt(e.target.value, 10) })
              }
              min={10}
              max={100}
              placeholder="40"
            />
          </div>
          <div>
            <label className="block text-sm text-luxury-muted mb-1">CFG Scale</label>
            <input
              type="number"
              step="0.5"
              className="input-luxury"
              value={settings.cfgScale}
              onChange={(e) =>
                setSettings({ ...settings, cfgScale: parseFloat(e.target.value) })
              }
              min={1}
              max={20}
              placeholder="6"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-gold flex items-center gap-2">
          <Save size={16} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}

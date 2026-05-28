"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";
import { Sparkles } from "lucide-react";
import GenerationProgress from "@/components/GenerationProgress";
import LoadingSpinner from "@/components/LoadingSpinner";
import ReferenceImageUpload from "@/components/ReferenceImageUpload";

interface Influencer {
  id: string;
  name: string;
  profilePic: string | null;
  referenceImagePath: string | null;
  basePrompt: string;
  seed: number;
}

interface ScenePreset {
  id: string;
  name: string;
  prompt: string;
}

interface StylePreset {
  id: string;
  name: string;
  promptTemplate: string;
}

function GenerateContent() {
  const searchParams = useSearchParams();
  const preselectedId = searchParams.get("influencer");

  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [scenePresets, setScenePresets] = useState<ScenePreset[]>([]);
  const [stylePresets, setStylePresets] = useState<StylePreset[]>([]);
  const [selectedId, setSelectedId] = useState(preselectedId || "");
  const [scenePrompt, setScenePrompt] = useState("");
  const [selectedScene, setSelectedScene] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [consistencyStrength, setConsistencyStrength] = useState(0.65);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/influencers").then((r) => r.json()),
      fetch("/api/presets").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
    ]).then(([infs, presets, settings]) => {
      setInfluencers(infs);
      setScenePresets(presets.scenePresets || []);
      setStylePresets(presets.stylePresets || []);
      if (settings.denoiseStrength != null) {
        setConsistencyStrength(settings.denoiseStrength);
      }
      if (preselectedId) setSelectedId(preselectedId);
      else if (infs.length > 0) setSelectedId(infs[0].id);
      setLoading(false);
    });
  }, [preselectedId]);

  const handleSceneSelect = (scene: ScenePreset) => {
    setSelectedScene(scene.id);
    setScenePrompt(scene.prompt);
  };

  const handleGenerate = async () => {
    if (!selectedId) {
      toast.error("Select an influencer first");
      return;
    }

    setGenerating(true);
    setResultImage(null);
    setProgress(10);
    setProgressMsg("Starting generation...");

    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + 5, 90));
    }, 2000);

    try {
      setProgress(25);
      setProgressMsg("Sending to ComfyUI...");

      const formData = new FormData();
      formData.append("influencerId", selectedId);
      formData.append("scenePrompt", scenePrompt);
      formData.append("denoiseStrength", String(consistencyStrength));
      if (selectedStyle) formData.append("stylePresetId", selectedStyle);
      if (referenceFile) {
        formData.append("referenceImage", referenceFile);
        formData.append("saveReference", "true");
      }

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      setProgress(100);
      setProgressMsg("Complete!");
      setResultImage(data.imageUrl);

      if (data.usedImg2Img) {
        toast.success(
          `Image generated with img2img (consistency ${data.denoiseStrength})`
        );
      } else if (data.modelAutoCorrected) {
        toast.success(`Image generated (using model: ${data.modelUsed})`);
      } else {
        toast.success("Image generated!");
      }

      if (data.referenceImagePath && referenceFile) {
        setInfluencers((prev) =>
          prev.map((inf) =>
            inf.id === selectedId
              ? { ...inf, referenceImagePath: data.referenceImagePath }
              : inf
          )
        );
        setReferenceFile(null);
      }
    } catch (err) {
      clearInterval(progressInterval);
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const selected = influencers.find((i) => i.id === selectedId);
  const willUseImg2Img = Boolean(referenceFile || selected?.referenceImagePath);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 pt-12 lg:pt-0 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-gradient-gold">
          Generate
        </h1>
        <p className="text-luxury-muted mt-2">
          Uses fixed seed + base prompt for consistent identity. Reference images
          enable img2img for stronger face consistency.
        </p>
      </div>

      {influencers.length === 0 ? (
        <div className="card-luxury p-8 text-center">
          <p className="text-luxury-muted">Create an influencer first</p>
        </div>
      ) : (
        <>
          <div className="card-luxury p-6 space-y-4">
            <label className="block text-sm text-luxury-muted">Select Influencer</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {influencers.map((inf) => (
                <button
                  key={inf.id}
                  onClick={() => {
                    setSelectedId(inf.id);
                    setReferenceFile(null);
                  }}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedId === inf.id
                      ? "border-luxury-gold bg-luxury-gold/10"
                      : "border-luxury-border hover:border-luxury-gold/50"
                  }`}
                >
                  <p className="font-medium text-luxury-gold">{inf.name}</p>
                  <p className="text-xs text-luxury-muted mt-1">Seed: {inf.seed}</p>
                  {inf.referenceImagePath && (
                    <p className="text-xs text-green-400/80 mt-0.5">Has reference</p>
                  )}
                </button>
              ))}
            </div>

            {selected && (
              <div className="p-3 bg-luxury-dark rounded-lg">
                <p className="text-xs text-luxury-muted">Base prompt (locked):</p>
                <p className="text-xs font-mono text-gray-400 mt-1 line-clamp-2">
                  {selected.basePrompt}
                </p>
              </div>
            )}
          </div>

          <div className="card-luxury p-6 space-y-4">
            <ReferenceImageUpload
              label="Upload reference for consistency"
              currentImageUrl={selected?.referenceImagePath}
              onFileSelect={setReferenceFile}
              onClear={() => setReferenceFile(null)}
              disabled={generating}
              hint="Saved to this influencer and auto-used on every future generation. Upload a clear face photo."
            />

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-luxury-muted">
                  Consistency Strength
                </label>
                <span className="text-sm text-luxury-gold font-mono">
                  {consistencyStrength.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={0.9}
                step={0.05}
                value={consistencyStrength}
                onChange={(e) =>
                  setConsistencyStrength(parseFloat(e.target.value))
                }
                disabled={generating}
                className="w-full accent-luxury-gold"
              />
              <div className="flex justify-between text-xs text-luxury-muted mt-1">
                <span>0.3 — more creative</span>
                <span>0.65 — default</span>
                <span>0.9 — closest to reference</span>
              </div>
              {willUseImg2Img ? (
                <p className="text-xs text-luxury-gold mt-2">
                  img2img mode — {Math.round(consistencyStrength * 100)}% new /{" "}
                  {Math.round((1 - consistencyStrength) * 100)}% reference
                </p>
              ) : (
                <p className="text-xs text-luxury-muted mt-2">
                  No reference — using txt2img. Upload or save a reference to
                  enable img2img.
                </p>
              )}
            </div>
          </div>

          <div className="card-luxury p-6 space-y-4">
            <label className="block text-sm text-luxury-muted">Scene Presets</label>
            <div className="flex flex-wrap gap-2">
              {scenePresets.map((scene) => (
                <button
                  key={scene.id}
                  onClick={() => handleSceneSelect(scene)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedScene === scene.id
                      ? "bg-luxury-gold text-black border-luxury-gold"
                      : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
                  }`}
                >
                  {scene.name}
                </button>
              ))}
            </div>

            <label className="block text-sm text-luxury-muted">Scene / Pose Prompt</label>
            <textarea
              className="input-luxury resize-none"
              rows={3}
              placeholder="Describe the scene, pose, outfit..."
              value={scenePrompt}
              onChange={(e) => {
                setScenePrompt(e.target.value);
                setSelectedScene("");
              }}
            />
          </div>

          <div className="card-luxury p-6 space-y-4">
            <label className="block text-sm text-luxury-muted">
              Style Override (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStyle("")}
                className={`px-3 py-1.5 rounded-full text-sm border ${
                  !selectedStyle
                    ? "bg-luxury-gold text-black border-luxury-gold"
                    : "border-luxury-border text-luxury-muted"
                }`}
              >
                Default (from profile)
              </button>
              {stylePresets.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedStyle === style.id
                      ? "bg-luxury-gold text-black border-luxury-gold"
                      : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          <GenerationProgress
            progress={progress}
            message={progressMsg}
            isGenerating={generating}
          />

          <button
            onClick={handleGenerate}
            disabled={generating || !selectedId}
            className="btn-gold w-full flex items-center justify-center gap-2 text-lg py-4"
          >
            <Sparkles size={20} />
            {generating
              ? "Generating..."
              : willUseImg2Img
                ? "Generate (img2img)"
                : "Generate Image"}
          </button>

          {resultImage && (
            <div className="card-luxury p-4">
              <h3 className="text-luxury-gold font-display text-lg mb-4">Generated Image</h3>
              <div className="relative aspect-square max-w-lg mx-auto rounded-lg overflow-hidden">
                <Image
                  src={resultImage}
                  alt="Generated"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex justify-center gap-4 mt-4">
                <a href={resultImage} download className="btn-gold">
                  Download
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <GenerateContent />
    </Suspense>
  );
}

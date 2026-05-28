"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { Sparkles, Trash2, Edit, User } from "lucide-react";
import InfluencerForm, { InfluencerFormData } from "@/components/InfluencerForm";
import ImageGallery, { GalleryImage } from "@/components/ImageGallery";
import LoadingSpinner from "@/components/LoadingSpinner";
import ReferenceImageUpload from "@/components/ReferenceImageUpload";
import { parseJsonArray } from "@/lib/prompts";

interface Influencer {
  id: string;
  name: string;
  age: number | null;
  ethnicity: string | null;
  skinTone: string | null;
  hairStyle: string | null;
  hairColor: string | null;
  eyeColor: string | null;
  bodyType: string | null;
  bio: string | null;
  basePrompt: string;
  negativePrompt: string;
  seed: number;
  profilePic: string | null;
  referenceImagePath: string | null;
  modelName: string;
  stylePresetIds: string;
  images: GalleryImage[];
}

export default function InfluencerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [influencer, setInfluencer] = useState<Influencer | null>(null);
  const [stylePresets, setStylePresets] = useState<Array<{ id: string; name: string }>>([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [referenceUploading, setReferenceUploading] = useState(false);

  const load = useCallback(async () => {
    const [infRes, presetRes] = await Promise.all([
      fetch(`/api/influencers/${id}`),
      fetch("/api/presets"),
    ]);
    if (infRes.ok) setInfluencer(await infRes.json());
    if (presetRes.ok) {
      const data = await presetRes.json();
      setStylePresets(data.stylePresets || []);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (data: InfluencerFormData, styleIds: string[]) => {
    const res = await fetch(`/api/influencers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, stylePresetIds: styleIds }),
    });
    if (!res.ok) {
      toast.error("Failed to update");
      throw new Error("Failed");
    }
    toast.success("Influencer updated");
    setEditing(false);
    load();
  };

  const handleDelete = async () => {
    if (!confirm(`Delete ${influencer?.name}? This cannot be undone.`)) return;
    const res = await fetch(`/api/influencers/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Influencer deleted");
      router.push("/influencers");
    } else {
      toast.error("Failed to delete");
    }
  };

  const handleImageDelete = async (imageId: string) => {
    await fetch(`/api/images/${imageId}`, { method: "DELETE" });
    load();
  };

  const handleReferenceUpload = async (file: File | null) => {
    if (!file) return;
    setReferenceUploading(true);
    try {
      const formData = new FormData();
      formData.append("referenceImage", file);
      const res = await fetch(`/api/influencers/${id}/reference`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      toast.success("Reference image saved");
      load();
    } catch {
      toast.error("Failed to upload reference");
    } finally {
      setReferenceUploading(false);
    }
  };

  const handleReferenceRemove = async () => {
    if (!confirm("Remove saved reference image?")) return;
    const res = await fetch(`/api/influencers/${id}/reference`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Reference removed");
      load();
    } else {
      toast.error("Failed to remove reference");
    }
  };

  const handleTagUpdate = async (imageId: string, tags: string[]) => {
    await fetch("/api/images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: imageId, tags }),
    });
    load();
  };

  if (loading) return <LoadingSpinner />;
  if (!influencer) {
    return (
      <div className="pt-12 lg:pt-0 text-center">
        <p className="text-luxury-muted">Influencer not found</p>
      </div>
    );
  }

  const formInitial: Partial<InfluencerFormData> = {
    name: influencer.name,
    age: influencer.age ? String(influencer.age) : "",
    ethnicity: influencer.ethnicity || "",
    skinTone: influencer.skinTone || "",
    hairStyle: influencer.hairStyle || "",
    hairColor: influencer.hairColor || "",
    eyeColor: influencer.eyeColor || "",
    bodyType: influencer.bodyType || "",
    bio: influencer.bio || "",
    basePrompt: influencer.basePrompt,
    negativePrompt: influencer.negativePrompt,
    seed: String(influencer.seed),
    modelName: influencer.modelName,
  };

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-32 h-32 relative rounded-xl overflow-hidden bg-luxury-card flex-shrink-0">
          {influencer.profilePic ? (
            <Image src={influencer.profilePic} alt={influencer.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={48} className="text-luxury-muted" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <h1 className="font-display text-3xl font-bold text-gradient-gold">
            {influencer.name}
          </h1>
          {influencer.ethnicity && (
            <p className="text-luxury-muted mt-1">{influencer.ethnicity}</p>
          )}
          {influencer.bio && (
            <p className="text-sm mt-3 text-gray-300">{influencer.bio}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs px-2 py-1 bg-luxury-gold/20 text-luxury-gold rounded">
              Seed: {influencer.seed}
            </span>
            <span className="text-xs px-2 py-1 bg-luxury-card border border-luxury-border rounded text-luxury-muted">
              {influencer.images?.length || 0} images
            </span>
          </div>
          <div className="flex gap-3 mt-4">
            <Link
              href={`/generate?influencer=${id}`}
              className="btn-gold flex items-center gap-2 text-sm"
            >
              <Sparkles size={16} /> Generate
            </Link>
            <button
              onClick={() => setEditing(!editing)}
              className="btn-outline-gold flex items-center gap-2 text-sm"
            >
              <Edit size={16} /> {editing ? "Cancel" : "Edit"}
            </button>
            <button
              onClick={handleDelete}
              className="btn-outline-gold text-red-400 border-red-400/50 flex items-center gap-2 text-sm"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>

      {editing ? (
        <div className="card-luxury p-6">
          <InfluencerForm
            initial={formInitial}
            stylePresets={stylePresets}
            selectedStyleIds={parseJsonArray(influencer.stylePresetIds)}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
          />
        </div>
      ) : (
        <div className="card-luxury p-4">
          <p className="text-sm text-luxury-muted mb-1">Base Prompt (consistency locked)</p>
          <p className="text-sm font-mono text-gray-300">{influencer.basePrompt}</p>
        </div>
      )}

      <div className="card-luxury p-6">
        <h2 className="font-display text-xl text-luxury-gold mb-4">
          Reference Image (img2img)
        </h2>
        <ReferenceImageUpload
          label="Upload reference for consistency"
          currentImageUrl={influencer.referenceImagePath}
          onFileSelect={handleReferenceUpload}
          disabled={referenceUploading}
          hint="Used automatically on every generation for this influencer. Clear front-facing photos work best."
        />
        {influencer.referenceImagePath && (
          <button
            type="button"
            onClick={handleReferenceRemove}
            className="mt-3 text-sm text-red-400 hover:text-red-300"
          >
            Remove saved reference
          </button>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl text-luxury-gold mb-4">Gallery</h2>
        <ImageGallery
          images={influencer.images || []}
          onDelete={handleImageDelete}
          onTagUpdate={handleTagUpdate}
        />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import InfluencerForm, { InfluencerFormData } from "@/components/InfluencerForm";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function NewInfluencerPage() {
  const router = useRouter();
  const [stylePresets, setStylePresets] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/presets")
      .then((r) => r.json())
      .then((data) => {
        setStylePresets(data.stylePresets || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (data: InfluencerFormData, styleIds: string[]) => {
    const res = await fetch("/api/influencers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, stylePresetIds: styleIds }),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error || "Failed to create influencer");
      throw new Error("Failed");
    }

    const influencer = await res.json();
    toast.success(`${influencer.name} created!`);
    router.push(`/influencers/${influencer.id}`);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 pt-12 lg:pt-0 max-w-3xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-gradient-gold">
          Create Influencer
        </h1>
        <p className="text-luxury-muted mt-2">
          Define attributes — base prompt and seed stay fixed for consistency
        </p>
      </div>
      <div className="card-luxury p-6">
        <InfluencerForm
          stylePresets={stylePresets}
          onSubmit={handleSubmit}
          submitLabel="Create Influencer"
        />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import ImageGallery, { GalleryImage } from "@/components/ImageGallery";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Influencer {
  id: string;
  name: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [filterId, setFilterId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async (influencerId?: string) => {
    const url = influencerId
      ? `/api/images?influencerId=${influencerId}`
      : "/api/images";
    const res = await fetch(url);
    if (res.ok) setImages(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetch("/api/influencers")
      .then((r) => r.json())
      .then(setInfluencers);
    load();
  }, []);

  useEffect(() => {
    setLoading(true);
    load(filterId || undefined);
  }, [filterId]);

  const handleDelete = async (id: string) => {
    await fetch(`/api/images/${id}`, { method: "DELETE" });
    load(filterId || undefined);
  };

  const handleTagUpdate = async (id: string, tags: string[]) => {
    await fetch("/api/images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, tags }),
    });
    load(filterId || undefined);
  };

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      <div>
        <h1 className="font-display text-3xl font-bold text-gradient-gold">
          Gallery
        </h1>
        <p className="text-luxury-muted mt-2">
          All generated images across your influencers
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterId("")}
          className={`px-4 py-2 rounded-full text-sm border transition-colors ${
            !filterId
              ? "bg-luxury-gold text-black border-luxury-gold"
              : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
          }`}
        >
          All
        </button>
        {influencers.map((inf) => (
          <button
            key={inf.id}
            onClick={() => setFilterId(inf.id)}
            className={`px-4 py-2 rounded-full text-sm border transition-colors ${
              filterId === inf.id
                ? "bg-luxury-gold text-black border-luxury-gold"
                : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
            }`}
          >
            {inf.name}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <ImageGallery
          images={images}
          onDelete={handleDelete}
          onTagUpdate={handleTagUpdate}
        />
      )}
    </div>
  );
}

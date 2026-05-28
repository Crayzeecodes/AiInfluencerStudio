"use client";

import { useState } from "react";
import Image from "next/image";
import { Download, Trash2, Tag, X } from "lucide-react";
import toast from "react-hot-toast";

export interface GalleryImage {
  id: string;
  imageUrl: string;
  scenePrompt?: string | null;
  tags: string;
  createdAt: string;
}

const TAG_OPTIONS = [
  "instagram-ready",
  "story",
  "post",
  "reel",
  "profile",
  "draft",
];

interface ImageGalleryProps {
  images: GalleryImage[];
  onDelete: (id: string) => Promise<void>;
  onTagUpdate: (id: string, tags: string[]) => Promise<void>;
}

export default function ImageGallery({
  images,
  onDelete,
  onTagUpdate,
}: ImageGalleryProps) {
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const parseTags = (tags: string): string[] => {
    try {
      return JSON.parse(tags);
    } catch {
      return [];
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this image?")) return;
    setDeleting(id);
    try {
      await onDelete(id);
      toast.success("Image deleted");
      if (selected?.id === id) setSelected(null);
    } catch {
      toast.error("Failed to delete image");
    } finally {
      setDeleting(null);
    }
  };

  const handleTagToggle = async (image: GalleryImage, tag: string) => {
    const current = parseTags(image.tags);
    const updated = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    await onTagUpdate(image.id, updated);
    if (selected?.id === image.id) {
      setSelected({ ...selected, tags: JSON.stringify(updated) });
    }
  };

  if (images.length === 0) {
    return (
      <div className="card-luxury p-12 text-center">
        <p className="text-luxury-muted">No images yet. Generate your first image!</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((img) => {
          const tags = parseTags(img.tags);
          return (
            <div
              key={img.id}
              className="card-luxury overflow-hidden group cursor-pointer"
              onClick={() => setSelected(img)}
            >
              <div className="aspect-square relative">
                <Image
                  src={img.imageUrl}
                  alt="Generated"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(img.imageUrl, "_blank");
                    }}
                    className="p-2 bg-luxury-gold text-black rounded-full"
                    aria-label="Download"
                  >
                    <Download size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(img.id);
                    }}
                    disabled={deleting === img.id}
                    className="p-2 bg-red-600 text-white rounded-full"
                    aria-label="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {tags.length > 0 && (
                <div className="p-2 flex flex-wrap gap-1">
                  {tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 bg-luxury-gold/20 text-luxury-gold rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selected && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="card-luxury max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-4 border-b border-luxury-border">
              <h3 className="font-display text-xl text-luxury-gold">Image Details</h3>
              <button onClick={() => setSelected(null)} className="text-luxury-muted hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="p-4 grid md:grid-cols-2 gap-6">
              <div className="relative aspect-square">
                <Image
                  src={selected.imageUrl}
                  alt="Full size"
                  fill
                  className="object-contain rounded-lg"
                />
              </div>
              <div className="space-y-4">
                {selected.scenePrompt && (
                  <div>
                    <p className="text-sm text-luxury-muted mb-1">Scene Prompt</p>
                    <p className="text-sm">{selected.scenePrompt}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-luxury-muted mb-2 flex items-center gap-1">
                    <Tag size={14} /> Tags
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TAG_OPTIONS.map((tag) => {
                      const active = parseTags(selected.tags).includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => handleTagToggle(selected, tag)}
                          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                            active
                              ? "bg-luxury-gold text-black border-luxury-gold"
                              : "border-luxury-border text-luxury-muted hover:border-luxury-gold"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <a
                    href={selected.imageUrl}
                    download
                    className="btn-gold flex items-center gap-2"
                  >
                    <Download size={16} /> Download
                  </a>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="btn-outline-gold text-red-400 border-red-400/50 hover:bg-red-400/10 flex items-center gap-2"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

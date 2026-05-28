"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, ImageIcon } from "lucide-react";

interface ReferenceImageUploadProps {
  label?: string;
  currentImageUrl?: string | null;
  previewUrl?: string | null;
  onFileSelect: (file: File | null) => void;
  onClear?: () => void;
  disabled?: boolean;
  hint?: string;
}

export default function ReferenceImageUpload({
  label = "Upload reference for consistency",
  currentImageUrl,
  previewUrl,
  onFileSelect,
  onClear,
  disabled = false,
  hint,
}: ReferenceImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const displayUrl = previewUrl || localPreview || currentImageUrl;

  const handleFile = (file: File | null) => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    if (file) {
      setLocalPreview(URL.createObjectURL(file));
      onFileSelect(file);
    } else {
      setLocalPreview(null);
      onFileSelect(null);
      onClear?.();
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm text-luxury-muted">{label}</label>
      {displayUrl ? (
        <div className="relative w-40 h-40 rounded-lg overflow-hidden border border-luxury-border">
          <Image src={displayUrl} alt="Reference" fill className="object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={() => {
                handleFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-full text-white hover:bg-red-600"
              aria-label="Remove reference"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="w-full border-2 border-dashed border-luxury-border rounded-lg p-8 flex flex-col items-center gap-2 hover:border-luxury-gold/50 transition-colors disabled:opacity-50"
        >
          <ImageIcon className="text-luxury-muted" size={32} />
          <span className="text-sm text-luxury-muted">Click to upload reference image</span>
          <span className="text-xs text-luxury-muted">PNG, JPG — used for img2img consistency</span>
        </button>
      )}
      {displayUrl && !disabled && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-outline-gold text-sm flex items-center gap-2"
        >
          <Upload size={14} /> Replace image
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {hint && <p className="text-xs text-luxury-muted">{hint}</p>}
      {currentImageUrl && !previewUrl && !localPreview && (
        <p className="text-xs text-luxury-gold">Saved reference — used automatically each generation</p>
      )}
    </div>
  );
}

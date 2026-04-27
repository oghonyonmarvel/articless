"use client";

import { useState, useRef } from "react";
import Image from "next/image";

interface Props {
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploader({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json();
    if (data.url) {
      onChange(data.url);
      setUrlInput(data.url);
    }
    setUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      {/* Preview */}
      {value && (
        <div className="relative aspect-video rounded-md overflow-hidden bg-surface-raised">
          <Image src={value} alt="Cover preview" fill className="object-cover" />
          <button
            onClick={() => { onChange(""); setUrlInput(""); }}
            className="absolute top-2 right-2 rounded-full bg-ink/70 text-surface w-6 h-6 text-xs flex items-center justify-center hover:bg-ink"
            aria-label="Remove image"
          >
            ×
          </button>
        </div>
      )}

      {/* Drop zone */}
      {!value && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="rounded-md border-2 border-dashed border-border cursor-pointer py-6 text-center hover:border-ink transition-colors"
        >
          <p className="text-xs text-ink-muted">
            {uploading ? "Uploading…" : "Drag & drop or click to upload"}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>
      )}

      {/* URL input */}
      <div>
        <input
          type="url"
          value={urlInput}
          onChange={(e) => { setUrlInput(e.target.value); onChange(e.target.value); }}
          placeholder="Or paste image URL"
          className="w-full text-xs text-ink bg-transparent border-b border-border outline-none py-1 placeholder:text-ink-muted focus:border-ink"
        />
      </div>
    </div>
  );
}

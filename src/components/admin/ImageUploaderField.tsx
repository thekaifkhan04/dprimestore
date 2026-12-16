"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload } from "lucide-react";

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}

export function ImageUploaderField({
  label,
  value,
  onChange,
  hint,
}: ImageUploaderFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-zinc-700">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value && (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-1">
            <Image
              src={value}
              alt={label}
              fill
              sizes="64px"
              className="object-contain"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://..."
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />

          <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-950">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? "Uploading..." : "Upload"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>
      {hint && <p className="text-[11px] text-zinc-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

"use client";

import { Upload, X } from "lucide-react";
import { useState } from "react";

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}

export function FileUploadField({
  label,
  value,
  onChange,
  accept = "image/*",
  placeholder = "https://... or upload file",
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        onChange(data.url);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[#141413]">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 flex-1 rounded-md border border-[#e4e4e0] bg-white px-3 text-sm text-[#141413] placeholder:text-[#9a9a94] focus:border-[#141413] focus:outline-none"
        />
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#e4e4e0] bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-[#f7f7f5]">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            title="Clear"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#e4e4e0] bg-white text-[#6b6b66] hover:text-[#141413]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {value && !value.endsWith(".pdf") && (
        <div className="mt-1.5 overflow-hidden rounded-md border border-[#e4e4e0] bg-[#f7f7f5] p-1.5 w-fit">
          <img
            src={value}
            alt={label}
            className="h-14 max-w-[180px] rounded object-cover"
          />
        </div>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

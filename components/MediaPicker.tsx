"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Film, ImagePlus, Plus, Video, X } from "lucide-react";

const MAX_PHOTOS = 12;
const MAX_VIDEOS = 3;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

type MediaPickerProps = {
  photos: File[];
  videos: File[];
  onPhotosChange: (files: File[]) => void;
  onVideosChange: (files: File[]) => void;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export function MediaPicker({
  photos,
  videos,
  onPhotosChange,
  onVideosChange,
}: MediaPickerProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");

  const photoPreviews = useMemo(
    () => photos.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [photos],
  );

  useEffect(() => {
    return () => {
      photoPreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [photoPreviews]);

  function handleAddPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = "";
    if (!incoming.length) return;

    setNotice("");
    const existingKeys = new Set(photos.map(fileKey));
    const valid: File[] = [];

    for (const file of incoming) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setNotice("Only JPG, PNG, or WebP photos are supported.");
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setNotice(`${file.name} exceeds the 8 MB photo limit.`);
        continue;
      }
      if (!existingKeys.has(fileKey(file))) {
        existingKeys.add(fileKey(file));
        valid.push(file);
      }
    }

    const combined = [...photos, ...valid];
    if (combined.length > MAX_PHOTOS) {
      setNotice(`You can upload up to ${MAX_PHOTOS} photos per property.`);
      onPhotosChange(combined.slice(0, MAX_PHOTOS));
      return;
    }
    if (valid.length) onPhotosChange(combined);
  }

  function handleAddVideos(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = "";
    if (!incoming.length) return;

    setNotice("");
    const existingKeys = new Set(videos.map(fileKey));
    const valid: File[] = [];

    for (const file of incoming) {
      if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type)) {
        setNotice("Only MP4, WebM, or MOV videos are supported.");
        continue;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setNotice(`${file.name} exceeds the 50 MB video limit.`);
        continue;
      }
      if (!existingKeys.has(fileKey(file))) {
        existingKeys.add(fileKey(file));
        valid.push(file);
      }
    }

    const combined = [...videos, ...valid];
    if (combined.length > MAX_VIDEOS) {
      setNotice(`You can upload up to ${MAX_VIDEOS} videos per property.`);
      onVideosChange(combined.slice(0, MAX_VIDEOS));
      return;
    }
    if (valid.length) onVideosChange(combined);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-3.5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-forest">
            Photos ({photos.length}/{MAX_PHOTOS})
          </span>
          <button
            type="button"
            disabled={photos.length >= MAX_PHOTOS}
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-forest transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {photos.length ? <Plus size={12} /> : <ImagePlus size={12} />}
            {photos.length ? "Add more photos" : "Select 1 or more photos"}
          </button>
        </div>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleAddPhotos}
        />
        <p className="mt-1 text-[10px] text-muted">
          Upload a single photo or multiple photos (JPG, PNG, WebP · max 8 MB each).
        </p>

        {photoPreviews.length > 0 && (
          <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {photoPreviews.map(({ file, url }, index) => (
              <div
                key={fileKey(file)}
                className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-50"
              >
                <img src={url} alt={file.name} className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onPhotosChange(photos.filter((_, i) => i !== index))}
                  className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-deep/80 text-white transition hover:bg-rose-600"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-stone-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-forest">
            Videos ({videos.length}/{MAX_VIDEOS})
          </span>
          <button
            type="button"
            disabled={videos.length >= MAX_VIDEOS}
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-forest transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {videos.length ? <Plus size={12} /> : <Video size={12} />}
            {videos.length ? "Add another video" : "Add property video"}
          </button>
        </div>
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          multiple
          className="hidden"
          onChange={handleAddVideos}
        />
        <p className="mt-1 text-[10px] text-muted">
          Optional walkthrough video(s) (MP4, WebM, MOV · max 50 MB each).
        </p>

        {videos.length > 0 && (
          <div className="mt-2.5 space-y-1.5">
            {videos.map((file, index) => (
              <div
                key={fileKey(file)}
                className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-[11px]"
              >
                <span className="flex min-w-0 items-center gap-2 text-ink">
                  <Film size={14} className="shrink-0 text-forest" />
                  <span className="truncate font-medium">{file.name}</span>
                  <span className="shrink-0 text-[10px] text-muted">({formatFileSize(file.size)})</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onVideosChange(videos.filter((_, i) => i !== index))}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {notice && <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">{notice}</p>}
    </div>
  );
}

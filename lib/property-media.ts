import {
  deletePropertyImages,
  deletePropertyVideos,
  uploadPropertyImages,
  uploadPropertyVideos,
  type StoredMedia,
} from "@/lib/cloudinary";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export const MAX_PROPERTY_PHOTOS = 12;
export const MAX_PROPERTY_VIDEOS = 3;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export type UploadedPropertyMedia = {
  images: StoredMedia[];
  videos: StoredMedia[];
};

/**
 * Validates and uploads property photo and video files from FormData.
 * Returns an error string if validation fails, or uploaded media records.
 */
export async function processPropertyMediaForm(
  form: FormData,
): Promise<{ error?: string; media: UploadedPropertyMedia }> {
  const photos = form
    .getAll("photos")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const videos = form
    .getAll("videos")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (photos.length > MAX_PROPERTY_PHOTOS) {
    return {
      error: `You can upload up to ${MAX_PROPERTY_PHOTOS} property photos.`,
      media: { images: [], videos: [] },
    };
  }
  if (photos.some((file) => !ALLOWED_IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_BYTES)) {
    return {
      error: "Photos must be JPG, PNG or WebP and no larger than 8 MB each.",
      media: { images: [], videos: [] },
    };
  }

  if (videos.length > MAX_PROPERTY_VIDEOS) {
    return {
      error: `You can upload up to ${MAX_PROPERTY_VIDEOS} property videos.`,
      media: { images: [], videos: [] },
    };
  }
  if (videos.some((file) => !ALLOWED_VIDEO_TYPES.has(file.type) || file.size > MAX_VIDEO_BYTES)) {
    return {
      error: "Videos must be MP4, WebM or MOV and no larger than 50 MB each.",
      media: { images: [], videos: [] },
    };
  }

  const [images, uploadedVideos] = await Promise.all([
    photos.length ? uploadPropertyImages(photos) : Promise.resolve([]),
    videos.length ? uploadPropertyVideos(videos) : Promise.resolve([]),
  ]);

  return { media: { images, videos: uploadedVideos } };
}

/** Best-effort cleanup of uploaded Cloudinary images and videos on rollback. */
export async function cleanupUploadedMedia(media: UploadedPropertyMedia) {
  await Promise.all([
    media.images.length
      ? deletePropertyImages(media.images.map((item) => item.publicId)).catch(() => undefined)
      : Promise.resolve(),
    media.videos.length
      ? deletePropertyVideos(media.videos.map((item) => item.publicId)).catch(() => undefined)
      : Promise.resolve(),
  ]);
}

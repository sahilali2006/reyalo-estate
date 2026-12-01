import { v2 as cloudinary } from "cloudinary";

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are required.");
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudinary;
}

export type StoredMedia = { url: string; publicId: string };
export type StoredImage = StoredMedia;

async function uploadMediaFiles(
  files: File[],
  options: { folder: string; resourceType: "image" | "video"; allowedFormats: string[] },
): Promise<StoredMedia[]> {
  const client = configureCloudinary();
  return Promise.all(
    files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = client.uploader.upload_stream(
          {
            folder: options.folder,
            resource_type: options.resourceType,
            allowed_formats: options.allowedFormats,
          },
          (error, response) => {
            if (error || !response) return reject(error ?? new Error("Cloudinary upload failed."));
            resolve({ secure_url: response.secure_url, public_id: response.public_id });
          },
        );
        stream.end(buffer);
      });
      return { url: result.secure_url, publicId: result.public_id };
    }),
  );
}

export async function uploadPropertyImages(files: File[]): Promise<StoredMedia[]> {
  return uploadMediaFiles(files, {
    folder: "reyalo-estate/properties",
    resourceType: "image",
    allowedFormats: ["jpg", "jpeg", "png", "webp"],
  });
}

export async function uploadSiteAsset(file: File): Promise<StoredMedia> {
  const [uploaded] = await uploadMediaFiles([file], {
    folder: "reyalo-estate/site",
    resourceType: "image",
    allowedFormats: ["jpg", "jpeg", "png", "webp"],
  });
  return uploaded;
}

export async function uploadPropertyVideos(files: File[]): Promise<StoredMedia[]> {
  return uploadMediaFiles(files, {
    folder: "reyalo-estate/properties/videos",
    resourceType: "video",
    allowedFormats: ["mp4", "webm", "mov"],
  });
}

export async function deletePropertyImages(publicIds: string[]) {
  if (!publicIds.length) return;
  const client = configureCloudinary();
  await Promise.all(publicIds.map((publicId) => client.uploader.destroy(publicId)));
}

export async function deletePropertyVideos(publicIds: string[]) {
  if (!publicIds.length) return;
  const client = configureCloudinary();
  await Promise.all(publicIds.map((publicId) => client.uploader.destroy(publicId, { resource_type: "video" })));
}

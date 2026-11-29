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

export type StoredImage = { url: string; publicId: string };

export async function uploadPropertyImages(files: File[]): Promise<StoredImage[]> {
  const client = configureCloudinary();
  return Promise.all(files.map(async (file) => {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = client.uploader.upload_stream(
        { folder: "reyalo-estate/properties", resource_type: "image", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
        (error, response) => {
          if (error || !response) return reject(error ?? new Error("Cloudinary upload failed."));
          resolve({ secure_url: response.secure_url, public_id: response.public_id });
        },
      );
      stream.end(buffer);
    });
    return { url: result.secure_url, publicId: result.public_id };
  }));
}

export async function deletePropertyImages(publicIds: string[]) {
  if (!publicIds.length) return;
  const client = configureCloudinary();
  await Promise.all(publicIds.map((publicId) => client.uploader.destroy(publicId)));
}

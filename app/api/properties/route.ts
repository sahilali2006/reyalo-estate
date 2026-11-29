import { connectToDatabase } from "@/lib/db";
import { uploadPropertyImages } from "@/lib/cloudinary";
import { errorJson, handleApiError, json } from "@/lib/http";
import { checkSameOrigin, rateLimit } from "@/lib/security";
import { referenceCode } from "@/lib/refs";
import { Property } from "@/models/Property";
import { z } from "zod";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page") || 1));
    const limit = Math.min(30, Math.max(1, Number(params.get("limit") || 12)));
    const filter: Record<string, unknown> = { status: "approved" };
    if (["Ghazipur", "Varanasi", "Lucknow"].includes(params.get("city") || "")) filter.city = params.get("city");
    if (["sell", "rent"].includes(params.get("purpose") || "")) filter.listingType = params.get("purpose");
    if (params.get("type")) filter.propertyType = params.get("type");
    const query = (params.get("q") || "").trim().slice(0, 80);
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["title", "locality", "city", "propertyType"].map((field) => ({ [field]: { $regex: escaped, $options: "i" } }));
    }
    const min = Number(params.get("minPrice"));
    const max = Number(params.get("maxPrice"));
    if (Number.isFinite(min) && min > 0 || Number.isFinite(max) && max > 0) {
      filter.expectedPrice = {
        ...(Number.isFinite(min) && min > 0 ? { $gte: min } : {}),
        ...(Number.isFinite(max) && max > 0 ? { $lte: max } : {}),
      };
    }

    const sort: Record<string, 1 | -1> = params.get("sort") === "price-low" ? { expectedPrice: 1 } : params.get("sort") === "price-high" ? { expectedPrice: -1 } : { createdAt: -1 };
    const [items, total] = await Promise.all([
      Property.find(filter).select("-ownerName -ownerPhone").sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Property.countDocuments(filter),
    ]);
    return json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return handleApiError(error);
  }
}

const submissionSchema = z.object({
  listingType: z.enum(["sell", "rent"]),
  propertyType: z.string().trim().min(2).max(60),
  city: z.enum(["Ghazipur", "Varanasi", "Lucknow"]),
  locality: z.string().trim().min(2).max(120),
  expectedPrice: z.coerce.number().positive().max(10_000_000_000),
  size: z.string().trim().min(2).max(40),
  ownerName: z.string().trim().min(2).max(100),
  ownerPhone: z.string().trim().regex(/^[0-9+()\s-]{10,25}$/),
});

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const limited = rateLimit(request, "owner-submission", 5, 60_000);
  if (limited) return limited;

  let uploaded: { url: string; publicId: string }[] = [];
  try {
    const form = await request.formData();
    const input = submissionSchema.safeParse(Object.fromEntries(form.entries()));
    if (!input.success) return errorJson("Please complete all required property and contact details.", 400, input.error.issues);

    const files = form.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0);
    if (files.length > 5) return errorJson("You can upload up to five property photos.", 400);
    if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      return errorJson("Photos must be JPG, PNG or WebP and no larger than 5 MB each.", 400);
    }

    if (files.length) uploaded = await uploadPropertyImages(files);
    await connectToDatabase();
    const property = await Property.create({
      ...input.data,
      title: `${input.data.propertyType} in ${input.data.locality}`,
      images: uploaded,
      submittedBy: "owner",
      status: "pending",
      referenceCode: referenceCode("RE"),
    });
    return json({ id: String(property._id), referenceCode: property.referenceCode, status: property.status }, 201);
  } catch (error) {
    if (uploaded.length) {
      const { deletePropertyImages } = await import("@/lib/cloudinary");
      await deletePropertyImages(uploaded.map((image) => image.publicId)).catch(() => undefined);
    }
    return handleApiError(error);
  }
}

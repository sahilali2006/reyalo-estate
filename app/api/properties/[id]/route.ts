import { getSessionUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { deletePropertyImages, deletePropertyVideos } from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import { sendPropertyStatusEmail } from "@/lib/email";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { isValidId } from "@/lib/ids";
import { checkSameOrigin } from "@/lib/security";
import { Property } from "@/models/Property";
import { z } from "zod";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Property not found.", 404);
    const user = await getSessionUser();
    const filter = user?.role === "admin" ? { _id: id } : { _id: id, status: "approved" };
    const property = await Property.findOne(filter)
      .select(user?.role === "admin" ? "+ownerName +ownerPhone +ownerEmail" : "-ownerName -ownerPhone -ownerEmail")
      .lean();
    if (!property) return errorJson("Property not found.", 404);
    return json(property);
  } catch (error) {
    return handleApiError(error);
  }
}

const updateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "archived"]).optional(),
  featured: z.boolean().optional(),
  description: z.string().trim().max(3000).optional(),
  expectedPrice: z.number().positive().max(10_000_000_000).optional(),
});

export async function PATCH(request: Request, context: Context) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const user = await getSessionUser();
  if (!user) return errorJson("Sign in required.", 401);
  if (user.role !== "admin") return errorJson("Admin access required.", 403);

  try {
    const input = updateSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Invalid property update.", 400, input.error.issues);
    await connectToDatabase();
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Property not found.", 404);
    const existing = await Property.findById(id).select("status");
    if (!existing) return errorJson("Property not found.", 404);
    const updates = { ...input.data, ...(input.data.status ? { reviewedBy: user.id, reviewedAt: new Date() } : {}) };
    const property = await Property.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select("+ownerName +ownerPhone +ownerEmail");
    if (!property) return errorJson("Property not found.", 404);
    await writeAudit(user.id, "property.updated", "Property", id, `Updated ${property.referenceCode}`);
    if (input.data.status && input.data.status !== existing.status && property.ownerEmail) {
      await sendPropertyStatusEmail({
        to: property.ownerEmail,
        ownerName: property.ownerName,
        propertyId: String(property._id),
        propertyTitle: property.title,
        referenceCode: property.referenceCode,
        listingType: property.listingType,
        city: property.city,
        locality: property.locality,
        status: input.data.status,
      });
    }
    return json(property);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const user = await getSessionUser();
  if (!user) return errorJson("Sign in required.", 401);
  if (user.role !== "admin") return errorJson("Admin access required.", 403);

  try {
    await connectToDatabase();
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Property not found.", 404);
    const property = await Property.findById(id);
    if (!property) return errorJson("Property not found.", 404);
    const imageIds = (property.images || []).map((image: { publicId: string }) => image.publicId);
    const videoIds = (property.videos || []).map((video: { publicId: string }) => video.publicId);
    await property.updateOne({ status: "archived", reviewedBy: user.id, reviewedAt: new Date() });
    await Promise.all([
      deletePropertyImages(imageIds).catch((error) => console.error("Could not delete archived property images", error)),
      deletePropertyVideos(videoIds).catch((error) => console.error("Could not delete archived property videos", error)),
    ]);
    await writeAudit(user.id, "property.archived", "Property", id, `Archived ${property.referenceCode}`);
    return json({ id, status: "archived" });
  } catch (error) {
    return handleApiError(error);
  }
}

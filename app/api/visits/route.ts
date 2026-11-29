import { requireRole } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { isValidId } from "@/lib/ids";
import { checkSameOrigin, rateLimit } from "@/lib/security";
import { referenceCode } from "@/lib/refs";
import { Lead } from "@/models/Lead";
import { Property } from "@/models/Property";
import { SiteVisit } from "@/models/SiteVisit";
import { User } from "@/models/User";
import { z } from "zod";

const visitSchema = z.object({
  propertyId: z.string(),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+()\s-]{10,25}$/),
  preferredDate: z.coerce.date(),
  preferredTime: z.enum(["Morning", "Afternoon", "Evening"]),
});

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const limited = rateLimit(request, "site-visit", 5, 60_000);
  if (limited) return limited;
  try {
    const input = visitSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Please complete the visit request details.", 400, input.error.issues);
    if (!isValidId(input.data.propertyId)) return errorJson("The selected property is unavailable.", 404);
    if (input.data.preferredDate.getTime() < new Date(new Date().toDateString()).getTime()) return errorJson("Choose today or a future date.", 400);
    await connectToDatabase();
    const property = await Property.findOne({ _id: input.data.propertyId, status: "approved" }).select("_id title city locality");
    if (!property) return errorJson("The selected property is unavailable.", 404);
    const visit = await SiteVisit.create({ ...input.data, property: property._id, referenceCode: referenceCode("SV") });
    await Lead.create({
      name: input.data.name,
      phone: input.data.phone,
      message: `Site visit requested for ${property.title}, ${property.locality}, ${property.city}.`,
      source: "property",
      property: property._id,
      referenceCode: referenceCode("LD"),
    });
    return json({ id: String(visit._id), referenceCode: visit.referenceCode, status: visit.status }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: Request) {
  const access = await requireRole("employee");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    await connectToDatabase();
    const filter = user.role === "admin" ? {} : { assignedTo: user.id };
    const params = new URL(request.url).searchParams;
    if (params.get("status")) Object.assign(filter, { status: params.get("status") });
    const items = await SiteVisit.find(filter).populate("property", "title city locality referenceCode").populate("assignedTo", "name email").sort({ preferredDate: 1 }).limit(100).lean();
    const employees = user.role === "admin" ? await User.find({ role: "employee", active: true }).select("name email").sort({ name: 1 }).lean() : [];
    return json({ items, employees });
  } catch (error) {
    return handleApiError(error);
  }
}

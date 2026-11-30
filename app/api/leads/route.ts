import { requireRole } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { isValidId } from "@/lib/ids";
import { checkSameOrigin, rateLimit } from "@/lib/security";
import { referenceCode } from "@/lib/refs";
import { Lead } from "@/models/Lead";
import { Property } from "@/models/Property";
import { User } from "@/models/User";
import { z } from "zod";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+()\s-]{10,25}$/),
  email: z.union([z.string().email().max(160), z.literal("")]).optional(),
  message: z.string().trim().max(2000).optional(),
  propertyId: z.string().optional(),
  source: z.literal("contact").optional(),
});

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const limited = rateLimit(request, "lead", 8, 60_000);
  if (limited) return limited;
  try {
    const input = leadSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Please enter a valid name and phone number.", 400, input.error.issues);
    await connectToDatabase();
    let propertyId;
    if (input.data.propertyId) {
      if (!isValidId(input.data.propertyId)) return errorJson("The selected property is unavailable.", 404);
      const property = await Property.findOne({ _id: input.data.propertyId, status: "approved" }).select("_id");
      if (!property) return errorJson("The selected property is unavailable.", 404);
      propertyId = property._id;
    }
    const lead = await Lead.create({
      name: input.data.name,
      phone: input.data.phone,
      email: input.data.email || undefined,
      message: input.data.message || "",
      property: propertyId,
      source: propertyId ? "property" : input.data.source || "general",
      referenceCode: referenceCode("LD"),
    });
    return json({ id: String(lead._id), referenceCode: lead.referenceCode, status: lead.status }, 201);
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
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(params.get("limit") || 30)));
    const filter = user.role === "admin" ? {} : { assignedTo: user.id };
    if (params.get("status")) Object.assign(filter, { status: params.get("status") });
    const [items, total] = await Promise.all([
      Lead.find(filter).populate("property", "title city locality referenceCode").populate("assignedTo", "name email").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Lead.countDocuments(filter),
    ]);
    const employees = user.role === "admin" ? await User.find({ role: "employee", active: true }).select("name email").sort({ name: 1 }).lean() : [];
    return json({ items, employees, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return handleApiError(error);
  }
}

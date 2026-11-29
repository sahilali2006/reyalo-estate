import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { referenceCode } from "@/lib/refs";
import { checkSameOrigin } from "@/lib/security";
import { Property } from "@/models/Property";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().trim().min(4).max(100),
  listingType: z.enum(["sell", "rent"]),
  propertyType: z.string().trim().min(2).max(60),
  city: z.enum(["Ghazipur", "Varanasi", "Lucknow"]),
  locality: z.string().trim().min(2).max(120),
  expectedPrice: z.coerce.number().positive().max(10_000_000_000),
  size: z.string().trim().min(2).max(40),
  ownerName: z.string().trim().min(2).max(100),
  ownerPhone: z.string().trim().regex(/^[0-9+()\s-]{10,25}$/),
  description: z.string().trim().max(3000).optional(),
});

export async function GET(request: Request) {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const params = new URL(request.url).searchParams;
    const status = params.get("status");
    const filter = status && ["pending", "approved", "rejected", "archived"].includes(status) ? { status } : {};
    const items = await Property.find(filter).select("+ownerName +ownerPhone").sort({ createdAt: -1 }).limit(150).lean();
    return json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const access = await requireRole("admin");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    const input = createSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Complete all required property fields.", 400, input.error.issues);
    await connectToDatabase();
    const property = await Property.create({
      ...input.data,
      status: "pending",
      submittedBy: "admin",
      referenceCode: referenceCode("RE"),
    });
    await writeAudit(user.id, "property.created", "Property", String(property._id), `Created ${property.referenceCode}`);
    return json(property, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

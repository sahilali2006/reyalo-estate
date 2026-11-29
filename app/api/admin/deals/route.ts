import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { checkSameOrigin } from "@/lib/security";
import { isValidId } from "@/lib/ids";
import { Deal } from "@/models/Deal";
import { Lead } from "@/models/Lead";
import { Property } from "@/models/Property";
import { User } from "@/models/User";
import { z } from "zod";

const createSchema = z.object({
  propertyId: z.string(),
  leadId: z.string().optional(),
  employeeId: z.string(),
  amount: z.coerce.number().positive().max(10_000_000_000),
  commissionRate: z.coerce.number().min(0).max(100),
  notes: z.string().trim().max(2000).optional(),
});

export async function GET() {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const items = await Deal.find().populate("property", "title city locality referenceCode").populate("lead", "name phone referenceCode").populate("employee", "name email").sort({ createdAt: -1 }).limit(200).lean();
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
    if (!input.success) return errorJson("Complete the required deal details.", 400, input.error.issues);
    if (!isValidId(input.data.propertyId) || !isValidId(input.data.employeeId) || (input.data.leadId && !isValidId(input.data.leadId))) return errorJson("Choose valid property, employee and lead records.", 400);
    await connectToDatabase();
    const [property, employee, lead] = await Promise.all([
      Property.findById(input.data.propertyId).select("_id"),
      User.findOne({ _id: input.data.employeeId, role: "employee", active: true }).select("_id"),
      input.data.leadId ? Lead.findById(input.data.leadId).select("_id") : Promise.resolve(null),
    ]);
    if (!property || !employee || (input.data.leadId && !lead)) return errorJson("Choose an existing property, employee and optional lead.", 400);
    const commissionAmount = Math.round(input.data.amount * input.data.commissionRate) / 100;
    const deal = await Deal.create({
      property: property._id,
      employee: employee._id,
      lead: lead?._id,
      amount: input.data.amount,
      commissionRate: input.data.commissionRate,
      commissionAmount,
      notes: input.data.notes || "",
    });
    await writeAudit(user.id, "deal.created", "Deal", String(deal._id), "Created a deal record");
    return json(deal, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

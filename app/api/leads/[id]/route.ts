import { getSessionUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { isValidId } from "@/lib/ids";
import { checkSameOrigin } from "@/lib/security";
import { Lead } from "@/models/Lead";
import { User } from "@/models/User";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const leadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "closed", "lost"]).optional(),
  notes: z.string().trim().max(3000).optional(),
  assignedTo: z.string().nullable().optional(),
});

export async function PATCH(request: Request, context: Context) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const user = await getSessionUser();
  if (!user) return errorJson("Sign in required.", 401);
  try {
    const input = leadUpdateSchema.safeParse(await readJson(request));
    if (!input.success || Object.keys(input.data || {}).length === 0) return errorJson("Invalid lead update.", 400);
    if (user.role !== "admin" && input.data.assignedTo !== undefined) return errorJson("Only an admin can assign leads.", 403);
    if (user.role === "admin" && input.data.assignedTo && !isValidId(input.data.assignedTo)) return errorJson("Choose a valid employee.", 400);
    await connectToDatabase();
    if (user.role === "admin" && input.data.assignedTo) {
      const employee = await User.findOne({ _id: input.data.assignedTo, role: "employee", active: true }).select("_id");
      if (!employee) return errorJson("Choose an active employee.", 400);
    }
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Lead not found.", 404);
    const lead = await Lead.findById(id);
    if (!lead) return errorJson("Lead not found.", 404);
    if (user.role !== "admin" && String(lead.assignedTo || "") !== user.id) return errorJson("This lead is not assigned to you.", 403);
    const updates = { ...input.data, ...(input.data.assignedTo !== undefined ? { assignedTo: input.data.assignedTo || null } : {}) };
    await lead.updateOne(updates, { runValidators: true });
    const updated = await Lead.findById(id).populate("property", "title city locality").populate("assignedTo", "name email").lean();
    await writeAudit(user.id, "lead.updated", "Lead", id, `Updated lead ${lead.referenceCode}`);
    return json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

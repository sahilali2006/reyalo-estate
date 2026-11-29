import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { checkSameOrigin } from "@/lib/security";
import { isValidId } from "@/lib/ids";
import { Deal } from "@/models/Deal";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const schema = z.object({ status: z.enum(["open", "won", "lost"]).optional(), notes: z.string().trim().max(2000).optional() });

export async function PATCH(request: Request, context: Context) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const access = await requireRole("admin");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    const input = schema.safeParse(await readJson(request));
    if (!input.success || Object.keys(input.data || {}).length === 0) return errorJson("Invalid deal update.", 400);
    await connectToDatabase();
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Deal not found.", 404);
    const updates = { ...input.data, ...(input.data.status && input.data.status !== "open" ? { closedAt: new Date() } : {}) };
    const deal = await Deal.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).populate("property", "title referenceCode").populate("employee", "name email");
    if (!deal) return errorJson("Deal not found.", 404);
    await writeAudit(user.id, "deal.updated", "Deal", id, `Changed deal status to ${deal.status}`);
    return json(deal);
  } catch (error) {
    return handleApiError(error);
  }
}

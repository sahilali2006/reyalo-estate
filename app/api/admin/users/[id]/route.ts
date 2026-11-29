import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { isValidId } from "@/lib/ids";
import { checkSameOrigin } from "@/lib/security";
import { User } from "@/models/User";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
const schema = z.object({ active: z.boolean().optional(), name: z.string().trim().min(2).max(100).optional() });

export async function PATCH(request: Request, context: Context) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const access = await requireRole("admin");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    const input = schema.safeParse(await readJson(request));
    if (!input.success || Object.keys(input.data || {}).length === 0) return errorJson("Invalid employee update.", 400);
    await connectToDatabase();
    const { id } = await context.params;
    if (!isValidId(id)) return errorJson("Employee not found.", 404);
    if (id === user.id && input.data.active === false) return errorJson("You cannot deactivate your own account.", 400);
    const employee = await User.findOneAndUpdate({ _id: id, role: "employee" }, input.data, { new: true, runValidators: true }).select("name email role active");
    if (!employee) return errorJson("Employee not found.", 404);
    await writeAudit(user.id, "employee.updated", "User", id, `Updated employee ${employee.email}`);
    return json(employee);
  } catch (error) {
    return handleApiError(error);
  }
}

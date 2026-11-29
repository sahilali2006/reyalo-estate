import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { checkSameOrigin } from "@/lib/security";
import { User } from "@/models/User";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(160),
  password: z.string().min(12).max(200),
});

export async function GET() {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const users = await User.find().select("name email role active createdAt").sort({ name: 1 }).lean();
    return json({ items: users });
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
    if (!input.success) return errorJson("Enter a name, valid email and password with at least 12 characters.", 400, input.error.issues);
    await connectToDatabase();
    const passwordHash = await bcrypt.hash(input.data.password, 12);
    const employee = await User.create({ ...input.data, passwordHash, role: "employee", active: true });
    await writeAudit(user.id, "employee.created", "User", String(employee._id), `Created employee ${employee.email}`);
    return json({ id: String(employee._id), name: employee.name, email: employee.email, role: employee.role, active: employee.active }, 201);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) return errorJson("An account with that email already exists.", 409);
    return handleApiError(error);
  }
}

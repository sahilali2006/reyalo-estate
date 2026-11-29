import { createSession, verifyPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { errorJson, json, readJson, handleApiError } from "@/lib/http";
import { checkSameOrigin, rateLimit } from "@/lib/security";
import { User } from "@/models/User";
import { z } from "zod";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const limited = rateLimit(request, "login", 8, 60_000);
  if (limited) return limited;

  try {
    const input = loginSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Enter a valid email and password.", 400);
    await connectToDatabase();
    const user = await User.findOne({ email: input.data.email.toLowerCase(), active: true }).select("+passwordHash");
    if (!user || !(await verifyPassword(input.data.password, user.passwordHash))) {
      return errorJson("Email or password is incorrect.", 401);
    }

    await createSession({ id: String(user._id), role: user.role });
    return json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    return handleApiError(error);
  }
}

import { getSessionUser } from "@/lib/auth";
import { errorJson, json, handleApiError } from "@/lib/http";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return errorJson("Sign in required.", 401);
    return json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

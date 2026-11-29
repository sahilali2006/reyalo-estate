import { connectToDatabase } from "@/lib/db";
import { errorJson, json, handleApiError } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectToDatabase();
    return json({ status: "ok", database: "connected", timestamp: new Date().toISOString() });
  } catch (error) {
    if (error instanceof Error && error.message.includes("MONGODB_URI")) {
      return errorJson("Database is not configured.", 503);
    }
    return handleApiError(error);
  }
}

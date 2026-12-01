import { connectToDatabase } from "@/lib/db";
import { handleApiError, json } from "@/lib/http";
import { defaultSiteContent } from "@/lib/site-content";
import { SiteContent } from "@/models/SiteContent";

export async function GET() {
  try {
    await connectToDatabase();
    const content = await SiteContent.findOne({ key: "main" }).select("-key -updatedBy").lean();
    return json({ ...defaultSiteContent, ...(content || {}) });
  } catch (error) {
    return handleApiError(error);
  }
}

import { connectToDatabase } from "@/lib/db";
import { handleApiError, json } from "@/lib/http";
import { defaultSiteContent } from "@/lib/site-content";
import { SiteContent } from "@/models/SiteContent";

export async function GET() {
  try {
    await connectToDatabase();
    const content = await SiteContent.findOne({ key: "main" }).select("-key -updatedBy").lean();
    const defaults = {
      ...defaultSiteContent,
      contactPhone: process.env.CONTACT_PHONE || defaultSiteContent.contactPhone,
      whatsappPhone: process.env.WHATSAPP_PHONE || defaultSiteContent.whatsappPhone,
      contactEmail: process.env.CONTACT_EMAIL || defaultSiteContent.contactEmail,
    };
    return json({ ...defaults, ...(content || {}) });
  } catch (error) {
    return handleApiError(error);
  }
}

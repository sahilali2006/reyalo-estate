import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { defaultSiteContent } from "@/lib/site-content";
import { checkSameOrigin } from "@/lib/security";
import { SiteContent } from "@/models/SiteContent";
import { z } from "zod";

const contentSchema = z.object({
  heroLead: z.string().trim().min(2).max(70),
  heroAccent: z.string().trim().min(2).max(70),
  heroSummary: z.string().trim().min(10).max(300),
  aboutSummary: z.string().trim().min(10).max(500),
  contactPhone: z.string().trim().min(8).max(25),
  whatsappPhone: z.string().trim().min(8).max(25),
  contactEmail: z.string().email().max(160),
});

export async function GET() {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const content = await SiteContent.findOne({ key: "main" }).select("-key").lean();
    return json(content || defaultSiteContent);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const access = await requireRole("admin");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    const input = contentSchema.safeParse(await readJson(request));
    if (!input.success) return errorJson("Review the website content fields and try again.", 400, input.error.issues);
    await connectToDatabase();
    const content = await SiteContent.findOneAndUpdate(
      { key: "main" },
      { ...input.data, updatedBy: user.id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).select("-key");
    await writeAudit(user.id, "content.updated", "SiteContent", String(content._id), "Updated public website content");
    return json(content);
  } catch (error) {
    return handleApiError(error);
  }
}

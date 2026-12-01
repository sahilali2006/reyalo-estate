import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { uploadSiteAsset } from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import { errorJson, handleApiError, json, readJson } from "@/lib/http";
import { checkSameOrigin } from "@/lib/security";
import { defaultSiteContent } from "@/lib/site-content";
import { SiteContent } from "@/models/SiteContent";
import { z } from "zod";

export const runtime = "nodejs";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_ASSET_BYTES = 5 * 1024 * 1024;
const optionalText = (max: number) => z.string().trim().max(max).optional();

const contentSchema = z.object({
  brandName: optionalText(60),
  logoUrl: optionalText(500),
  topBarText: optionalText(160),
  heroEyebrow: optionalText(100),
  heroLead: z.string().trim().min(2).max(90),
  heroAccent: z.string().trim().min(2).max(90),
  heroSummary: z.string().trim().min(10).max(400),
  heroImage: optionalText(500),
  aboutEyebrow: optionalText(80),
  aboutTitle: optionalText(120),
  aboutSummary: z.string().trim().min(10).max(800),
  aboutSecondary: optionalText(800),
  aboutImage: optionalText(500),
  sellEyebrow: optionalText(80),
  sellTitle: optionalText(120),
  sellSummary: optionalText(500),
  quoteText: optionalText(300),
  quoteAuthor: optionalText(120),
  footerTagline: optionalText(200),
  footerCities: optionalText(120),
  copyrightText: optionalText(160),
  contactPhone: z.string().trim().min(8).max(25),
  whatsappPhone: z.string().trim().min(8).max(25),
  contactEmail: z.string().trim().email().max(160),
});

export async function GET() {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const content = await SiteContent.findOne({ key: "main" }).select("-key").lean();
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

export async function PUT(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;
  const access = await requireRole("admin");
  if (!access.user) return access.response;
  const { user } = access;
  try {
    const contentType = request.headers.get("content-type") || "";
    let rawPayload: Record<string, unknown>;
    let logoFile: File | null = null;
    let heroImageFile: File | null = null;
    let aboutImageFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const entries: Record<string, unknown> = {};
      for (const [key, value] of form.entries()) {
        if (typeof value === "string") entries[key] = value;
      }
      rawPayload = entries;
      const lf = form.get("logoFile");
      const hf = form.get("heroImageFile");
      const af = form.get("aboutImageFile");
      if (lf instanceof File && lf.size > 0) logoFile = lf;
      if (hf instanceof File && hf.size > 0) heroImageFile = hf;
      if (af instanceof File && af.size > 0) aboutImageFile = af;
    } else {
      rawPayload = (await readJson(request)) as Record<string, unknown>;
    }

    const input = contentSchema.safeParse(rawPayload);
    if (!input.success) {
      return errorJson("Review the website content fields and try again.", 400, input.error.issues);
    }

    const filesToCheck = [logoFile, heroImageFile, aboutImageFile].filter((f): f is File => Boolean(f));
    if (filesToCheck.some((f) => !ALLOWED_IMAGE_TYPES.has(f.type) || f.size > MAX_ASSET_BYTES)) {
      return errorJson("Uploaded site images must be JPG, PNG or WebP and under 5 MB.", 400);
    }

    const updates: Record<string, unknown> = { ...input.data, updatedBy: user.id };
    const [uploadedLogo, uploadedHero, uploadedAbout] = await Promise.all([
      logoFile ? uploadSiteAsset(logoFile) : Promise.resolve(null),
      heroImageFile ? uploadSiteAsset(heroImageFile) : Promise.resolve(null),
      aboutImageFile ? uploadSiteAsset(aboutImageFile) : Promise.resolve(null),
    ]);
    if (uploadedLogo) updates.logoUrl = uploadedLogo.url;
    if (uploadedHero) updates.heroImage = uploadedHero.url;
    if (uploadedAbout) updates.aboutImage = uploadedAbout.url;

    await connectToDatabase();
    const content = await SiteContent.findOneAndUpdate(
      { key: "main" },
      updates,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).select("-key");
    await writeAudit(user.id, "content.updated", "SiteContent", String(content._id), "Updated public website content");
    return json(content);
  } catch (error) {
    return handleApiError(error);
  }
}

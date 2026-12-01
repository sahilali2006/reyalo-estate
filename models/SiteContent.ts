import mongoose, { Schema } from "mongoose";
import { defaultSiteContent } from "@/lib/site-content";

const siteContentSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main" },
    brandName: { type: String, default: defaultSiteContent.brandName },
    logoUrl: { type: String, default: defaultSiteContent.logoUrl },
    topBarText: { type: String, default: defaultSiteContent.topBarText },
    heroEyebrow: { type: String, default: defaultSiteContent.heroEyebrow },
    heroLead: { type: String, default: defaultSiteContent.heroLead },
    heroAccent: { type: String, default: defaultSiteContent.heroAccent },
    heroSummary: { type: String, default: defaultSiteContent.heroSummary },
    heroImage: { type: String, default: defaultSiteContent.heroImage },
    aboutEyebrow: { type: String, default: defaultSiteContent.aboutEyebrow },
    aboutTitle: { type: String, default: defaultSiteContent.aboutTitle },
    aboutSummary: { type: String, default: defaultSiteContent.aboutSummary },
    aboutSecondary: { type: String, default: defaultSiteContent.aboutSecondary },
    aboutImage: { type: String, default: defaultSiteContent.aboutImage },
    sellEyebrow: { type: String, default: defaultSiteContent.sellEyebrow },
    sellTitle: { type: String, default: defaultSiteContent.sellTitle },
    sellSummary: { type: String, default: defaultSiteContent.sellSummary },
    quoteText: { type: String, default: defaultSiteContent.quoteText },
    quoteAuthor: { type: String, default: defaultSiteContent.quoteAuthor },
    footerTagline: { type: String, default: defaultSiteContent.footerTagline },
    footerCities: { type: String, default: defaultSiteContent.footerCities },
    copyrightText: { type: String, default: defaultSiteContent.copyrightText },
    contactPhone: { type: String, default: defaultSiteContent.contactPhone },
    whatsappPhone: { type: String, default: defaultSiteContent.whatsappPhone },
    contactEmail: { type: String, default: defaultSiteContent.contactEmail },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false },
);

export const SiteContent = mongoose.models.SiteContent || mongoose.model("SiteContent", siteContentSchema);

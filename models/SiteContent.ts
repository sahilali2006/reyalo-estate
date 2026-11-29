import mongoose, { Schema } from "mongoose";

const siteContentSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main" },
    heroLead: { type: String, default: "Find a place" },
    heroAccent: { type: String, default: "that feels like yours." },
    heroSummary: { type: String, default: "Good homes. Good people. A little more local knowledge. Let’s find the right place to begin." },
    aboutSummary: { type: String, default: "We’re a local team that believes finding a place should feel as good as living in it." },
    contactPhone: { type: String, default: "+919876543210" },
    whatsappPhone: { type: String, default: "919876543210" },
    contactEmail: { type: String, default: "hello@reyaloestate.com" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false },
);

export const SiteContent = mongoose.models.SiteContent || mongoose.model("SiteContent", siteContentSchema);

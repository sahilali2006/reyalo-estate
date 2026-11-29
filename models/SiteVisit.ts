import mongoose, { Schema } from "mongoose";

const siteVisitSchema = new Schema(
  {
    property: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, enum: ["Morning", "Afternoon", "Evening"], required: true },
    status: { type: String, enum: ["requested", "confirmed", "completed", "cancelled"], default: "requested", index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
    referenceCode: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

export const SiteVisit = mongoose.models.SiteVisit || mongoose.model("SiteVisit", siteVisitSchema);

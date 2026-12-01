import mongoose, { Schema } from "mongoose";

const mediaSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, required: true } },
  { _id: false },
);

const propertySchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    listingType: { type: String, enum: ["sell", "rent"], required: true, index: true },
    propertyType: { type: String, required: true, trim: true, index: true },
    city: { type: String, enum: ["Ghazipur", "Varanasi", "Lucknow"], required: true, index: true },
    locality: { type: String, required: true, trim: true, maxlength: 120 },
    expectedPrice: { type: Number, required: true, min: 1, index: true },
    size: { type: String, required: true, trim: true, maxlength: 40 },
    bedrooms: { type: Number, min: 0, max: 30 },
    bathrooms: { type: Number, min: 0, max: 30 },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    amenities: { type: [String], default: [] },
    images: { type: [mediaSchema], default: [] },
    videos: { type: [mediaSchema], default: [] },
    ownerName: { type: String, required: true, trim: true, maxlength: 100, select: false },
    ownerPhone: { type: String, required: true, trim: true, maxlength: 25, select: false },
    ownerEmail: { type: String, trim: true, lowercase: true, maxlength: 160, select: false },
    status: { type: String, enum: ["pending", "approved", "rejected", "archived"], default: "pending", index: true },
    submittedBy: { type: String, enum: ["owner", "admin"], default: "owner" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    featured: { type: Boolean, default: false },
    referenceCode: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

propertySchema.index({ status: 1, city: 1, listingType: 1, propertyType: 1, expectedPrice: 1, createdAt: -1 });

export const Property = mongoose.models.Property || mongoose.model("Property", propertySchema);

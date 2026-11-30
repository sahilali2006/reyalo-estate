import mongoose, { Schema } from "mongoose";

const leadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, trim: true, maxlength: 2000, default: "" },
    source: { type: String, enum: ["property", "general", "owner", "contact"], default: "general", index: true },
    property: { type: Schema.Types.ObjectId, ref: "Property", index: true },
    status: { type: String, enum: ["new", "contacted", "qualified", "closed", "lost"], default: "new", index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
    notes: { type: String, trim: true, maxlength: 3000, default: "" },
    referenceCode: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

leadSchema.index({ status: 1, assignedTo: 1, createdAt: -1 });

export const Lead = mongoose.models.Lead || mongoose.model("Lead", leadSchema);

import mongoose, { Schema } from "mongoose";

const dealSchema = new Schema(
  {
    property: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    lead: { type: Schema.Types.ObjectId, ref: "Lead" },
    employee: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    commissionRate: { type: Number, required: true, min: 0, max: 100 },
    commissionAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["open", "won", "lost"], default: "open", index: true },
    closedAt: Date,
    notes: { type: String, trim: true, maxlength: 2000, default: "" },
  },
  { timestamps: true, versionKey: false },
);

export const Deal = mongoose.models.Deal || mongoose.model("Deal", dealSchema);

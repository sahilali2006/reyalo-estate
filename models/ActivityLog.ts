import mongoose, { Schema } from "mongoose";

const activityLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    action: { type: String, required: true, maxlength: 80 },
    targetType: { type: String, required: true, maxlength: 60 },
    targetId: { type: String, required: true, maxlength: 80 },
    summary: { type: String, required: true, maxlength: 240 },
  },
  { timestamps: true, versionKey: false },
);

export const ActivityLog = mongoose.models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);

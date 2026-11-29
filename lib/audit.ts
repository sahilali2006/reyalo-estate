import { ActivityLog } from "@/models/ActivityLog";
import { connectToDatabase } from "@/lib/db";

export async function writeAudit(actor: string, action: string, targetType: string, targetId: string, summary: string) {
  await connectToDatabase();
  await ActivityLog.create({ actor, action, targetType, targetId, summary });
}

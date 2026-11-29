import { requireRole } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { handleApiError, json } from "@/lib/http";
import { ActivityLog } from "@/models/ActivityLog";
import { Deal } from "@/models/Deal";
import { Lead } from "@/models/Lead";
import { Property } from "@/models/Property";
import { SiteVisit } from "@/models/SiteVisit";
import { User } from "@/models/User";

export async function GET() {
  const { response } = await requireRole("admin");
  if (response) return response;
  try {
    await connectToDatabase();
    const [properties, pendingProperties, leads, newLeads, visits, requestedVisits, employees, deals, recentActivity] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: "pending" }),
      Lead.countDocuments(),
      Lead.countDocuments({ status: "new" }),
      SiteVisit.countDocuments(),
      SiteVisit.countDocuments({ status: "requested" }),
      User.countDocuments({ active: true, role: "employee" }),
      Deal.countDocuments(),
      ActivityLog.find().populate("actor", "name email").sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    return json({
      stats: { properties, pendingProperties, leads, newLeads, visits, requestedVisits, employees, deals },
      recentActivity,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

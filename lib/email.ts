import nodemailer from "nodemailer";

export type PropertyEmailStatus = "pending" | "approved" | "rejected" | "archived";

type PropertyStatusEmailInput = {
  to?: string | null;
  ownerName: string;
  propertyId: string;
  propertyTitle: string;
  referenceCode: string;
  listingType: "sell" | "rent";
  city: string;
  locality: string;
  status: PropertyEmailStatus;
};

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildCopy(input: PropertyStatusEmailInput) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const contactEmail = process.env.CONTACT_EMAIL || "hello@reyaloestate.com";
  const contactPhone = process.env.CONTACT_PHONE || "+91 82993 12391";
  const purposeLabel = input.listingType === "rent" ? "Rent" : "Sale";
  const liveUrl = `${siteUrl}/property/${input.propertyId}`;

  switch (input.status) {
    case "pending":
      return {
        subject: `Property Received (${input.referenceCode}) — Under Review | Reyalo Estate`,
        badge: "Under Review",
        heading: "We received your property submission.",
        body: `Your ${purposeLabel.toLowerCase()} listing "${input.propertyTitle}" in ${input.locality}, ${input.city} has been received and is currently pending review by our local team.`,
        extra: "Once our team verifies the details, we will notify you by email when it goes live.",
        ctaLabel: "",
        ctaUrl: "",
        contactEmail,
        contactPhone,
      };
    case "approved":
      return {
        subject: `Property Approved (${input.referenceCode}) — Now Live | Reyalo Estate`,
        badge: "Approved & Live",
        heading: "Great news! Your property is now live.",
        body: `Your ${purposeLabel.toLowerCase()} listing "${input.propertyTitle}" in ${input.locality}, ${input.city} has been approved and is now visible to buyers and tenants on Reyalo Estate.`,
        extra: "Our team will handle incoming enquiries and coordinate genuine site visits with you.",
        ctaLabel: "View Live Property",
        ctaUrl: liveUrl,
        contactEmail,
        contactPhone,
      };
    case "rejected":
      return {
        subject: `Update on Your Property Listing (${input.referenceCode}) | Reyalo Estate`,
        badge: "Not Approved",
        heading: "Your property submission could not be approved right now.",
        body: `After reviewing "${input.propertyTitle}" (${input.locality}, ${input.city}), our team was unable to publish it in its current form.`,
        extra: `Please reply to ${contactEmail} or call ${contactPhone} with your reference code (${input.referenceCode}) if you would like to update the details or photos.`,
        ctaLabel: "",
        ctaUrl: "",
        contactEmail,
        contactPhone,
      };
    case "archived":
      return {
        subject: `Property Archived (${input.referenceCode}) | Reyalo Estate`,
        badge: "Archived",
        heading: "Your property listing has been archived.",
        body: `Your listing "${input.propertyTitle}" in ${input.locality}, ${input.city} has been moved to archived status and is no longer shown in public search.`,
        extra: `If this was unexpected or you want to reactivate it, please contact us at ${contactEmail} or ${contactPhone}.`,
        ctaLabel: "",
        ctaUrl: "",
        contactEmail,
        contactPhone,
      };
  }
}

/**
 * Sends a best-effort email notification to the property owner when a listing
 * is submitted or when its review status changes. Never throws to callers.
 */
export async function sendPropertyStatusEmail(input: PropertyStatusEmailInput): Promise<void> {
  const recipient = (input.to || "").trim();
  if (!recipient) return;

  const transporter = createTransporter();
  if (!transporter) {
    console.warn(
      `[email] SMTP not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). Skipped ${input.status} email to ${recipient} (${input.referenceCode}).`,
    );
    return;
  }

  const copy = buildCopy(input);
  const from = process.env.SMTP_FROM || `Reyalo Estate <${process.env.SMTP_USER}>`;

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f5f8f5;padding:24px;color:#19241d;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
        <div style="background:#176344;padding:20px 24px;color:#ffffff;">
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e2ce9b;font-weight:700;">Reyalo Estate</div>
          <h1 style="margin:8px 0 0;font-size:20px;font-weight:600;">${escapeHtml(copy.heading)}</h1>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;font-size:14px;">Hi ${escapeHtml(input.ownerName)},</p>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#374151;">${escapeHtml(copy.body)}</p>
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:14px 16px;margin-bottom:16px;font-size:13px;">
            <div><strong>Reference Code:</strong> ${escapeHtml(input.referenceCode)}</div>
            <div style="margin-top:4px;"><strong>Status:</strong> ${escapeHtml(copy.badge)}</div>
            <div style="margin-top:4px;"><strong>Location:</strong> ${escapeHtml(input.locality)}, ${escapeHtml(input.city)}</div>
          </div>
          <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:#4b5563;">${escapeHtml(copy.extra)}</p>
          ${
            copy.ctaUrl
              ? `<p style="margin:0 0 20px;"><a href="${escapeHtml(copy.ctaUrl)}" style="display:inline-block;background:#176344;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;">${escapeHtml(copy.ctaLabel)}</a></p>`
              : ""
          }
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:18px 0;" />
          <p style="margin:0;font-size:12px;color:#6b7280;">Need help? Call ${escapeHtml(copy.contactPhone)} or email ${escapeHtml(copy.contactEmail)}.</p>
        </div>
      </div>
    </div>
  `;

  const text = [
    `Hi ${input.ownerName},`,
    "",
    copy.heading,
    copy.body,
    "",
    `Reference Code: ${input.referenceCode}`,
    `Status: ${copy.badge}`,
    `Location: ${input.locality}, ${input.city}`,
    "",
    copy.extra,
    copy.ctaUrl ? `View property: ${copy.ctaUrl}` : "",
    "",
    `Reyalo Estate · ${copy.contactPhone} · ${copy.contactEmail}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await transporter.sendMail({
      from,
      to: recipient,
      subject: copy.subject,
      text,
      html,
    });
  } catch (error) {
    console.error(`[email] Failed sending ${input.status} email to ${recipient}:`, error);
  }
}

import { InfoPage } from "@/components/InfoPage";

export const metadata = {
  title: "Privacy Policy | Reyalo Estate",
  description:
    "How Reyalo Estate collects, uses, stores, and protects personal information, property media, enquiries, and visit requests.",
};

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      eyebrow="Privacy policy"
      lastUpdated="Last updated: December 2026"
      title={
        <>
          Your details deserve
          <br />
          <em className="text-gold-light">care and respect.</em>
        </>
      }
      intro="Reyalo Estate is committed to handling your personal information transparently and responsibly. This Privacy Policy explains what data we collect across Ghazipur, Varanasi, and Lucknow, why we collect it, how we safeguard it, and the rights you have over your information."
      sections={[
        {
          heading: "Information you choose to share with us",
          paragraphs: [
            "We collect only the information needed to help you buy, sell, rent, or inspect a property through Reyalo Estate. Depending on how you interact with our website, this may include:",
          ],
          bullets: [
            "Contact details: your full name, mobile number, and email address when you submit an enquiry, request a callback, or schedule a site visit.",
            "Property listing details: property type, city, locality, expected price or monthly rent, dimensions, description, and owner contact details when you submit a property for sale or rent.",
            "Uploaded media: photographs and walkthrough videos that you voluntarily attach to a property listing.",
            "Search and communication preferences: preferred cities, budget range, preferred visit dates and time slots, and follow-up notes shared with our local team.",
          ],
        },
        {
          heading: "Information collected automatically",
          paragraphs: [
            "When you browse our website, our servers and hosting infrastructure may automatically record standard technical information such as your IP address, browser type, device type, pages visited, and timestamps.",
            "We use this technical data solely to maintain website security, prevent spam or automated abuse (such as rate-limiting repeated form submissions), diagnose errors, and improve page speed and usability. We do not use intrusive third-party ad-tracking pixels.",
          ],
        },
        {
          heading: "How we use your information",
          paragraphs: [
            "Your personal information is used strictly for legitimate real-estate coordination and customer support purposes:",
          ],
          bullets: [
            "Responding to your property enquiries via phone call, WhatsApp, or email.",
            "Scheduling, confirming, and coordinating on-ground property site visits with our local representatives.",
            "Reviewing, verifying, and publishing owner-submitted property listings, photos, and videos.",
            "Maintaining internal CRM, lead-assignment, and deal records so our team can give you consistent follow-up.",
            "Complying with applicable Indian laws, regulatory requests, or dispute resolution obligations.",
          ],
        },
        {
          heading: "Property photos, videos & owner contact privacy",
          paragraphs: [
            "When an owner submits a property for sale or rent, their name and phone number are stored securely for internal team verification and are never displayed publicly on property cards or search pages.",
            "Uploaded property photos and walkthrough videos are reviewed by our team before a listing is approved. Please ensure that any media you upload does not include sensitive personal documents, private family details, or individuals who have not consented to appear.",
          ],
        },
        {
          heading: "Sharing of information & trusted service providers",
          paragraphs: [
            "Reyalo Estate does not sell, rent, or trade your personal information to third-party marketers or data brokers.",
            "To operate this platform reliably, we rely on a small number of trusted infrastructure providers—such as cloud database hosting, media storage (Cloudinary) for property photos and videos, and website hosting. These providers process data only as necessary to deliver the service under appropriate security controls.",
            "When you express interest in a specific property or schedule a visit, relevant details may be shared with our assigned local representative or the verified property owner strictly to facilitate that visit or transaction.",
          ],
        },
        {
          heading: "Data storage, security safeguards & retention",
          paragraphs: [
            "We implement reasonable technical and organizational safeguards—including encrypted HTTPS connections, role-based access controls for admin and employee portals, and restricted database projections—to protect your data against unauthorized access, loss, or misuse.",
            "We retain enquiry, visit, and listing records only for as long as needed to fulfill your request, maintain accurate business and audit logs, or satisfy legal and accounting requirements. Archived property media is removed from active storage when a listing is retired.",
          ],
        },
        {
          heading: "Your rights & choices",
          paragraphs: [
            "In line with applicable Indian data protection principles, you are in control of the information you share with us. You may contact us at any time to:",
          ],
          bullets: [
            "Request a summary of the personal information we hold from your submissions.",
            "Ask us to correct inaccurate contact details or update your property listing.",
            "Request deletion or archiving of your listing, photos, videos, or enquiry data (subject to records required by law).",
            "Opt out of further follow-up calls or WhatsApp messages from our team.",
          ],
        },
        {
          heading: "Policy updates & grievance contact",
          paragraphs: [
            "We may update this Privacy Policy periodically as our services evolve. Any revisions will be reflected on this page with an updated effective date.",
            "If you have questions, concerns, or requests regarding your privacy or data deletion, please reach out to our team at hello@reyaloestate.com or call +91 82993 12391.",
          ],
        },
      ]}
    />
  );
}

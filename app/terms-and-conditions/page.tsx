import { InfoPage } from "@/components/InfoPage";

export const metadata = {
  title: "Terms & Conditions | Reyalo Estate",
  description:
    "Terms of use governing property search, owner submissions, site visit requests, and services on Reyalo Estate.",
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms & conditions"
      lastUpdated="Last updated: December 2026"
      title={
        <>
          Clear expectations
          <br />
          <em className="text-gold-light">make better moves.</em>
        </>
      }
      intro="Welcome to Reyalo Estate. By accessing or using this website, browsing listings, submitting a property, or requesting a site visit, you agree to be bound by these Terms & Conditions. Please read them carefully before proceeding."
      sections={[
        {
          heading: "Acceptance of terms & scope of platform",
          paragraphs: [
            "Reyalo Estate operates as a local real-estate discovery, listing, and coordination platform focused on residential, land, rental, and commercial properties across Ghazipur, Varanasi, and Lucknow, Uttar Pradesh.",
            "Using this website—whether as a buyer, tenant, property owner, or visitor—constitutes your acceptance of these terms and our Privacy Policy and Property Disclaimer.",
          ],
        },
        {
          heading: "Role of Reyalo Estate",
          paragraphs: [
            "Reyalo Estate facilitates introductions, property discovery, and site-visit coordination between prospective buyers or tenants and property owners or authorized representatives.",
            "Unless explicitly stated in a separate signed written agreement, Reyalo Estate is not a party to any sale deed, lease agreement, token receipt, or financial transaction entered into between parties, and does not act as a legal advisor, valuer, or escrow agent.",
          ],
        },
        {
          heading: "Property listings, pricing & availability",
          paragraphs: [
            "We strive to keep listing information accurate and up to date, including expected prices, monthly rents, measurements, amenities, photographs, and walkthrough videos.",
            "However, real-estate inventory changes rapidly. A property shown on the website may be sold, leased, withdrawn, or repriced without prior notice. All prices, availability, and terms must be confirmed directly with our team or the property owner before making any commitment.",
          ],
        },
        {
          heading: "Owner property submissions & media standards",
          paragraphs: [
            "When you submit a property for sale or rent on Reyalo Estate, you confirm and warrant that:",
          ],
          bullets: [
            "You are the lawful owner of the property or hold valid written authorization from the owner to list and market it.",
            "All details provided—including price, location, area/size, and contact information—are truthful, current, and not misleading.",
            "Any photographs or videos you upload are genuine depictions of the property and do not infringe anyone else's copyright, privacy, or intellectual property.",
            "Reyalo Estate reserves the right to review, verify, edit formatting, approve, reject, feature, or archive any submission at its discretion.",
          ],
        },
        {
          heading: "Enquiries, site visits & user conduct",
          paragraphs: [
            "Submitting an enquiry or scheduling a site visit does not reserve a property, create a binding offer, or guarantee availability at the requested time. Our team will contact you to confirm scheduling.",
            "To keep the platform safe and reliable for everyone, you agree not to:",
          ],
          bullets: [
            "Submit false, spam, or abusive enquiries, or impersonate another person.",
            "Attempt to scrape, crawl, reverse-engineer, or disrupt the website, APIs, or security controls.",
            "Use listing data or contact channels for unsolicited bulk marketing or unlawful purposes.",
          ],
        },
        {
          heading: "Intellectual property rights",
          paragraphs: [
            "All Reyalo Estate trademarks, logos, page designs, copy, and curated visual assets belong to Reyalo Estate and may not be copied, republished, or commercially exploited without prior written permission.",
            "By uploading property photos or videos, you grant Reyalo Estate a non-exclusive, royalty-free license to host, display, and format that media on our website and official communication channels for the purpose of marketing your listing.",
          ],
        },
        {
          heading: "Limitation of liability",
          paragraphs: [
            "To the fullest extent permitted by applicable law, Reyalo Estate, its team members, and partners shall not be liable for any direct, indirect, incidental, or consequential loss arising from your reliance on website listings, temporary service unavailability, or disputes between buyers, tenants, and property owners.",
            "All users are strongly advised to conduct independent legal, technical, and financial due diligence before paying any token amount or signing property documents.",
          ],
        },
        {
          heading: "Governing law, updates & contact",
          paragraphs: [
            "These Terms & Conditions are governed by the laws of India. Any disputes arising in connection with this website shall be subject to the exclusive jurisdiction of the competent courts in Uttar Pradesh, India.",
            "We may revise these terms from time to time. Continued use of the website after changes are posted constitutes acceptance of the updated terms. Questions may be sent to hello@reyaloestate.com.",
          ],
        },
      ]}
    />
  );
}

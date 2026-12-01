import { InfoPage } from "@/components/InfoPage";

export const metadata = {
  title: "Property Disclaimer | Reyalo Estate",
  description:
    "Important disclaimer on property listings, measurements, RERA & title verification, media, and independent due diligence.",
};

export default function PropertyDisclaimerPage() {
  return (
    <InfoPage
      eyebrow="Property disclaimer"
      lastUpdated="Last updated: December 2026"
      title={
        <>
          Make every decision
          <br />
          <em className="text-gold-light">with verified details.</em>
        </>
      }
      intro="Property listings, photos, and videos on Reyalo Estate are provided to help you discover opportunities across Ghazipur, Varanasi, and Lucknow. They are for general informational purposes only and are not a substitute for independent legal, technical, or financial verification."
      sections={[
        {
          heading: "Informational purpose & no professional advice",
          paragraphs: [
            "Nothing on this website—including listing descriptions, price labels, neighbourhood notes, or conversations with our coordinators—constitutes legal, tax, investment, valuation, or architectural advice.",
            "Every property transaction carries unique legal and financial considerations. You should consult qualified advocates, chartered accountants, or licensed surveyors before making any purchase, lease, or investment decision.",
          ],
        },
        {
          heading: "Accuracy of pricing, measurements & amenities",
          paragraphs: [
            "Listing prices, monthly rents, security deposits, plot dimensions, built-up or carpet areas, and listed amenities are compiled from information supplied by property owners, developers, or local sources.",
          ],
          bullets: [
            "Stated prices typically exclude government stamp duty, registration charges, GST (where applicable), maintenance deposits, utility connection fees, and brokerage or documentation costs.",
            "Area figures (such as sq ft, sq yd, or biswa/bigha conversions) are approximate and should be verified on-site and against registered title deeds.",
            "Availability and pricing may change without notice.",
          ],
        },
        {
          heading: "Independent legal, title & RERA verification checklist",
          paragraphs: [
            "Before paying any token, advance, or rent deposit, or executing an agreement to sell or lease, buyers and tenants are solely responsible for independently verifying all material facts with the relevant authorities, including:",
          ],
          bullets: [
            "Clear and marketable title, chain of ownership documents, and mutation/khatauni records where applicable.",
            "Encumbrance Certificate (EC) confirming the property is free from mortgages, liens, or pending litigation.",
            "UP-RERA registration status and project disclosures for applicable new residential or commercial developments.",
            "Sanctioned building plans, completion/occupancy certificates, and local municipal or development authority approvals.",
            "Land-use classification (residential, agricultural, commercial, or converted) and active electricity/water connections.",
          ],
        },
        {
          heading: "Photographs, walkthrough videos & visual impressions",
          paragraphs: [
            "Photos and videos displayed on Reyalo Estate are intended to give a helpful visual overview of a property, its layout, and its surroundings.",
            "Lighting, camera angles, furnishings, or time of capture may differ from the property's current physical condition. Virtual impressions or sample photos do not replace an in-person site visit and physical inspection.",
          ],
        },
        {
          heading: "Owner-supplied & third-party content",
          paragraphs: [
            "While Reyalo Estate reviews owner submissions before publishing them, we do not independently certify ownership documents, structural soundness, or regulatory compliance for every listing.",
            "Responsibility for the accuracy and legality of owner-submitted descriptions, pricing, and media rests with the submitting owner or authorized representative.",
          ],
        },
        {
          heading: "No binding offer, reservation, or transaction guarantee",
          paragraphs: [
            "Viewing a listing, sending a WhatsApp enquiry, or booking a site visit through this website does not create a binding offer, reservation, or guarantee that a transaction will be completed.",
            "Any sale, purchase, or rental arrangement becomes binding only when the relevant parties execute a formal written agreement in accordance with Indian law.",
          ],
        },
        {
          heading: "Report inaccurate or outdated listings",
          paragraphs: [
            "We take listing quality seriously. If you notice an error in pricing, location, availability, or media on any property page, please share the Property Reference ID with us at hello@reyaloestate.com or call +91 82993 12391 so our team can review and update it promptly.",
          ],
        },
      ]}
    />
  );
}

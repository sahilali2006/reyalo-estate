import { InfoPage } from "@/components/InfoPage";

export default function PropertyDisclaimerPage() {
  return <InfoPage eyebrow="Property disclaimer" title={<>Make every decision<br /><em className="text-gold-light">with verified details.</em></>} intro="Property listings are provided to help you discover opportunities. They are not a substitute for independent verification or professional advice." sections={[
    { heading: "Listing details and availability", body: "Prices, measurements, amenities, ownership, approvals and availability are supplied by owners or other sources and may change. Reyalo makes reasonable efforts to review submissions but cannot guarantee every detail is complete or error-free." },
    { heading: "Your independent checks", body: "Before paying, signing or committing, verify title and ownership, land use, building approvals, measurements, taxes, utilities, legal status and all other material details with qualified professionals and the relevant authorities." },
    { heading: "Images and descriptions", body: "Photographs and descriptions are illustrative. They may not show every feature, condition or surrounding influence. Visit the property and confirm the facts that matter to you." },
    { heading: "No offer or guarantee", body: "A listing or enquiry on this website is not a binding offer, reservation, valuation or guarantee of a transaction. Any agreement must be made directly by the relevant parties in writing." },
  ]} />;
}

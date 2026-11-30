import { InfoPage } from "@/components/InfoPage";

export default function ServicesPage() {
  return <InfoPage image="/images/house-corner.webp" cardImages={["/images/house-family.webp", "/images/service-rent.webp", "/images/service-list.webp", "/images/about-team.webp"]} eyebrow="Our services" title={<>Good guidance for<br /><em className="text-gold-light">your next move.</em></>} intro="Whether you are searching, renting, buying or listing, our local team helps you take the next step with clarity." sections={[
    { heading: "Buy a property", body: "Explore residential, land and commercial listings, shortlist suitable options and request a visit with our team." },
    { heading: "Find a rental", body: "Browse available rental properties by location, property type and budget. We can help coordinate a conversation and property visit." },
    { heading: "List your property", body: "Share your property details and photos with our team. We review each submission before it appears in public search." },
    { heading: "Property visits and local support", body: "Tell us when you would like to visit. A Reyalo representative will review your request and contact you to confirm availability." },
  ]} />;
}

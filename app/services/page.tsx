import { InfoPage } from "@/components/InfoPage";

export const metadata = {
  title: "Our Services | Reyalo Estate",
  description:
    "Explore Reyalo Estate services: buying homes and plots, finding rentals, listing properties with photos and video, guided site visits, and local documentation support.",
};

export default function ServicesPage() {
  return (
    <InfoPage
      image="/images/house-corner.webp"
      cardImages={[
        "/images/house-family.webp",
        "/images/service-rent.webp",
        "/images/service-list.webp",
        "/images/about-team.webp",
        "/images/apartment-varanasi.webp",
        "/images/plot-land.webp",
      ]}
      eyebrow="Our services"
      title={
        <>
          Good guidance for
          <br />
          <em className="text-gold-light">your next move.</em>
        </>
      }
      intro="Whether you are searching for a family home, renting a flat, investing in a plot, or listing your own property, our local team across Ghazipur, Varanasi, and Lucknow helps you move forward with clarity."
      sections={[
        {
          heading: "Buy residential homes, plots & commercial spaces",
          paragraphs: [
            "We help buyers cut through cluttered, unverified listings and focus on properties that genuinely match their budget, family needs, and preferred locality.",
          ],
          bullets: [
            "Curated options across independent houses, villas, 2/3/4 BHK apartments, residential plots, and commercial storefronts.",
            "Filter and shortlist by city, locality, property type, and budget with clear pricing.",
            "Honest local context on road connectivity, schools, markets, and neighbourhood growth.",
          ],
        },
        {
          heading: "Find a rental that fits your routine",
          paragraphs: [
            "Finding a clean, well-located rental shouldn't take weeks of dead-end phone calls. We connect tenants with verified homes and commercial spaces quickly.",
          ],
          bullets: [
            "Flats, independent floors, family homes, and retail or office spaces for rent.",
            "Clear upfront expectations on monthly rent, security deposit, and availability.",
            "Direct coordination for owner discussions and move-in timelines.",
          ],
        },
        {
          heading: "List & showcase your property with photos and video",
          paragraphs: [
            "Owners can submit their property in minutes—no complicated dashboards required. Add a single photo or a full gallery along with walkthrough videos so serious buyers and tenants can see your space clearly.",
          ],
          bullets: [
            "Support for both sale and rental listings across Ghazipur, Varanasi, and Lucknow.",
            "Upload up to 12 photos and up to 3 walkthrough videos per property.",
            "Every submission is reviewed by our team before going live, keeping your personal phone number private until qualified enquiries arrive.",
          ],
        },
        {
          heading: "Guided site visits & local coordination",
          paragraphs: [
            "Photos and videos are a great first step, but nothing replaces seeing a property in person. Schedule morning, afternoon, or evening visits directly from any listing page.",
          ],
          bullets: [
            "Confirmed appointment slots coordinated with the property owner and our local representative.",
            "On-ground assistance during the visit so you can inspect the space comfortably and ask practical questions.",
            "Prompt follow-up via call or WhatsApp with your unique visit reference.",
          ],
        },
        {
          heading: "Documentation & transaction guidance",
          paragraphs: [
            "Moving from a visit to a final agreement can feel overwhelming, especially for first-time buyers. Our team helps keep the process organized and transparent.",
          ],
          bullets: [
            "Practical checklists for reviewing title papers, measurement consistency, and token/agreement terms.",
            "Clear communication between buyer and seller on timelines and expectations.",
            "Introductions to local legal and registration professionals when formal verification or drafting is needed.",
          ],
        },
        {
          heading: "Local market & investment insights",
          paragraphs: [
            "Looking to invest in a growing corridor or compare rental yields across Purvanchal and Lucknow? Our team tracks on-ground demand, infrastructure projects, and realistic locality pricing.",
          ],
          bullets: [
            "Compare residential plots, ready-to-move homes, and commercial frontages across cities.",
            "Realistic guidance on resale potential and rental demand before you commit.",
          ],
        },
      ]}
    />
  );
}

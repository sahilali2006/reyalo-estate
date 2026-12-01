import { InfoPage } from "@/components/InfoPage";

export const metadata = {
  title: "About Us | Reyalo Estate",
  description:
    "Learn about Reyalo Estate — a local real-estate team serving Ghazipur, Varanasi, and Lucknow with verified listings, transparent guidance, and personal support.",
};

export default function AboutUsPage() {
  return (
    <InfoPage
      image="/images/about-team.webp"
      cardImages={[
        "/images/city-varanasi.webp",
        "/images/house-family.webp",
        "/images/apartment-rent.webp",
        "/images/sell-property.webp",
        "/images/city-lucknow.webp",
      ]}
      eyebrow="About Reyalo Estate"
      title={
        <>
          Rooted here.
          <br />
          <em className="text-gold-light">Ready to help.</em>
        </>
      }
      intro="Reyalo Estate is a local property platform and advisory team dedicated to making buying, selling, and renting across Ghazipur, Varanasi, and Lucknow clearer, calmer, and more trustworthy."
      sections={[
        {
          heading: "Local knowledge across Uttar Pradesh",
          paragraphs: [
            "Real estate is deeply local. A street two lanes over can feel completely different in terms of connectivity, water drainage, neighbourhood warmth, and long-term value.",
            "We focus specifically on Ghazipur, Varanasi, and Lucknow so our team knows the localities firsthand—from Assi and established residential colonies to emerging Golf City corridors and busy commercial roads.",
          ],
        },
        {
          heading: "Why we built Reyalo Estate",
          paragraphs: [
            "Too often, searching for a home or plot means dealing with outdated listings, duplicate posts, unclear pricing, and pushy calls.",
            "We started Reyalo Estate to offer a simpler alternative: reviewed listings with real photographs and walkthrough videos, plain-language property details, and a responsive team that listens before suggesting options.",
          ],
        },
        {
          heading: "How we work: transparency first",
          paragraphs: [
            "Every owner submission goes through a review step before appearing in public search. We believe trust is built through small, consistent habits:",
          ],
          bullets: [
            "Clear listing details with expected price, size, and locality upfront.",
            "Multi-photo and video showcases so you know what to expect before stepping out for a visit.",
            "No spam or sharing your personal contact details with unverified third parties.",
            "Direct, respectful communication via phone, WhatsApp, and scheduled on-site visits.",
          ],
        },
        {
          heading: "Who we serve",
          paragraphs: [
            "Whether you are taking your very first step into homeownership or managing a family property sale, we tailor our support to your pace:",
          ],
          bullets: [
            "Families and first-time buyers looking for ready-to-move houses, flats, or residential plots.",
            "Working professionals and students seeking clean, dependable rental homes.",
            "Property owners who want a straightforward, dignified way to reach genuine buyers and tenants.",
            "Business owners and investors searching for high-visibility commercial spaces and growth corridors.",
          ],
        },
        {
          heading: "Here for the whole move",
          paragraphs: [
            "From your first search filter to scheduling a site visit and navigating the conversations that follow, Reyalo Estate stays accessible and accountable.",
            "Have a question about a locality, a listing, or selling your own property? Call us at +91 82993 12391 or write to hello@reyaloestate.com—we're right here.",
          ],
        },
      ]}
    />
  );
}

import { InfoPage } from "@/components/InfoPage";

export default function AboutUsPage() {
  return <InfoPage eyebrow="About Reyalo Estate" title={<>Rooted here.<br /><em className="text-gold-light">Ready to help.</em></>} intro="We are a local property team helping people make clear, confident moves across Uttar Pradesh." sections={[
    { heading: "Local knowledge, shared openly", body: "We work across Ghazipur, Varanasi and Lucknow. Our team takes time to understand the neighbourhood, the property and the people making the decision, then shares what we know in plain language." },
    { heading: "A more personal property experience", body: "A home is a major part of life. We listen first, help buyers and renters compare their options, and guide owners through the next steps of listing and review." },
    { heading: "Here for the whole move", body: "From the first search to a property visit and the conversations that follow, Reyalo aims to make each step feel considered, responsive and straightforward." },
  ]} />;
}

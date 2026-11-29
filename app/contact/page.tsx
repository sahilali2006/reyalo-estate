import { InfoPage } from "@/components/InfoPage";

export default function ContactPage() {
  return <InfoPage contact eyebrow="Contact Reyalo" title={<>A local person.<br /><em className="text-gold-light">A helpful answer.</em></>} intro="Tell us what you are looking for, ask about a listing or share a property you would like to sell or rent." sections={[
    { heading: "Call us", body: "+91 98765 43210. Our team can help you with property enquiries, visits and owner submissions." },
    { heading: "Write to us", body: "Email hello@reyaloestate.com with your question and preferred way for us to get back to you." },
    { heading: "Where we work", body: "Ghazipur, Varanasi and Lucknow, Uttar Pradesh. Use the floating contact button to call or start a WhatsApp conversation." },
  ]} />;
}

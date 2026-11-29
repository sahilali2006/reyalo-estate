import { InfoPage } from "@/components/InfoPage";

export default function TermsPage() {
  return <InfoPage eyebrow="Terms & conditions" title={<>Clear expectations<br /><em className="text-gold-light">make better moves.</em></>} intro="By using this website, you agree to use it lawfully and to treat its listing information as a starting point for your own checks." sections={[
    { heading: "Website information", body: "We work to keep website content useful and current. Property details, availability, prices and images may change and should be confirmed with the owner or Reyalo representative before you make a decision." },
    { heading: "Enquiries and visits", body: "Submitting an enquiry or visit request does not create a booking, agency agreement or guarantee that a property remains available. Our team will contact you to discuss next steps." },
    { heading: "Acceptable use", body: "Do not misuse this website, attempt unauthorized access, submit false contact information or upload content that you do not have permission to share." },
    { heading: "Updates and questions", body: "We may update website features or these terms as the service changes. For questions about these terms, contact hello@reyaloestate.com." },
  ]} />;
}

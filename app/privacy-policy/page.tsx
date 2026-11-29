import { InfoPage } from "@/components/InfoPage";

export default function PrivacyPolicyPage() {
  return <InfoPage eyebrow="Privacy policy" title={<>Your details deserve<br /><em className="text-gold-light">care and respect.</em></>} intro="This policy explains how Reyalo Estate uses information submitted through this website. Please contact us if you have a question about your information." sections={[
    { heading: "Information you choose to share", body: "When you enquire, request a property visit or submit a listing, we may collect your name, phone number, email address, property preferences and the details or images you provide." },
    { heading: "How we use it", body: "We use submitted information to respond to your enquiry, arrange a requested visit, review an owner listing and provide property services you ask us about. We do not sell personal information." },
    { heading: "Storage and service providers", body: "Information is stored to operate the service and may be processed by providers that support database, image storage or website hosting. We use reasonable safeguards and limit staff access to business needs." },
    { heading: "Your choices", body: "You may contact us to ask about, correct or request deletion of information you submitted, subject to records we need to keep for legitimate business or legal reasons. Contact hello@reyaloestate.com." },
  ]} />;
}

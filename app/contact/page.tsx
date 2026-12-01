import { ContactForm } from "@/components/ContactForm";
import { ContactDetails } from "@/components/ContactDetails";
import { FloatingContact } from "@/components/FloatingContact";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SocialLinks } from "@/components/SocialLinks";

export const metadata = { title: "Contact | Reyalo Estate" };

export default function ContactPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#f4efe2] font-body text-ink">
      <SiteHeader />
      <section className="mx-auto grid w-[90%] max-w-6xl gap-12 py-14 lg:grid-cols-2 lg:gap-24 lg:py-24">
        <Stagger immediate stagger={0.1} delay={0.05}>
          <StaggerItem><p className="font-mono text-[11px] font-medium uppercase tracking-[.3em] text-[#8f6420]">Get in touch</p></StaggerItem>
          <StaggerItem><ContactDetails heading /></StaggerItem>
          <StaggerItem><p className="mt-5 max-w-lg text-base leading-8 text-ink/70">Looking to buy, rent or list a property in Ghazipur, Varanasi or Lucknow? Send us an enquiry with the details and our local team will reply with options, pricing and the next steps.</p></StaggerItem>
          <StaggerItem>
            <ContactDetails />
          </StaggerItem>
          <StaggerItem>
            <p className="mt-8 text-[11px] font-medium uppercase tracking-[.16em] text-[#8f6420]">Follow us</p>
            <SocialLinks tone="light" className="mt-3" />
          </StaggerItem>
        </Stagger>
        <Reveal x={40} y={0} delay={0.15}><ContactForm /></Reveal>
      </section>
      <SiteFooter />
      <FloatingContact />
    </main>
  );
}

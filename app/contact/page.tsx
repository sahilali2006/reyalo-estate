import { ContactForm } from "@/components/ContactForm";
import { FloatingContact } from "@/components/FloatingContact";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SocialLinks } from "@/components/SocialLinks";
import { COMPANY_CALL_LINK, COMPANY_PHONE_LABEL, COMPANY_WHATSAPP } from "@/lib/contact";

export const metadata = { title: "Contact | Reyalo Estate" };

const rows = [
  { label: "Contact", value: <>Reyalo Estate Team</> },
  { label: "Mob no.", value: <a className="font-mono tracking-wide transition hover:text-forest" href={COMPANY_CALL_LINK}>{COMPANY_PHONE_LABEL}</a> },
  { label: "WhatsApp", value: <a className="transition hover:text-forest" href={`https://wa.me/${COMPANY_WHATSAPP}?text=Hi%2C%20I%27d%20like%20to%20know%20about%20Reyalo%20Estate%20properties`} target="_blank" rel="noreferrer">Chat with us on WhatsApp</a> },
  { label: "Email", value: <a className="break-all transition hover:text-forest" href="mailto:hello@reyaloestate.com">hello@reyaloestate.com</a> },
  { label: "We work in", value: <>Ghazipur, Varanasi and Lucknow,<br />Uttar Pradesh, India</> },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#f4efe2] font-body text-ink">
      <SiteHeader />
      <section className="mx-auto grid w-[90%] max-w-6xl gap-12 py-14 lg:grid-cols-2 lg:gap-24 lg:py-24">
        <Stagger immediate stagger={0.1} delay={0.05}>
          <StaggerItem><p className="font-mono text-[11px] font-medium uppercase tracking-[.3em] text-[#8f6420]">Get in touch</p></StaggerItem>
          <StaggerItem><h1 className="mt-5 font-serif text-4xl font-bold leading-[1.1] text-ink sm:text-5xl">Talk to Reyalo Estate</h1></StaggerItem>
          <StaggerItem><p className="mt-5 max-w-lg text-base leading-8 text-ink/70">Looking to buy, rent or list a property in Ghazipur, Varanasi or Lucknow? Send us an enquiry with the details and our local team will reply with options, pricing and the next steps.</p></StaggerItem>
          <StaggerItem>
            <dl className="mt-9 border-b border-gold/35">
              {rows.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[96px_1fr] items-baseline gap-4 border-t border-gold/35 py-5 sm:grid-cols-[130px_1fr]">
                  <dt className="text-[11px] font-medium uppercase tracking-[.16em] text-[#8f6420]">{label}</dt>
                  <dd className="text-base leading-7 text-ink">{value}</dd>
                </div>
              ))}
            </dl>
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

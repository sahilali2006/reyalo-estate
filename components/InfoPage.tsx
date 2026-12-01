import Link from "next/link";
import { ParallaxBackground, Reveal, Stagger, StaggerItem } from "@/components/motion";
import type { ReactNode } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { FloatingContact } from "@/components/FloatingContact";
import { SiteControls } from "@/components/LanguageProvider";

type InfoSection = {
  heading: string;
  body?: string;
  paragraphs?: string[];
  bullets?: string[];
};

export function InfoPage({
  title,
  eyebrow,
  intro,
  sections,
  contact = false,
  image,
  cardImages,
  lastUpdated,
}: {
  title: ReactNode;
  eyebrow: string;
  intro: string;
  sections: InfoSection[];
  contact?: boolean;
  image?: string;
  cardImages?: string[];
  lastUpdated?: string;
}) {
  return (
    <main className="min-h-screen bg-paper font-body text-ink">
      <SiteHeader />
      <section className="relative isolate overflow-hidden bg-forest px-[5%] py-20 text-white md:py-28">
        <SiteControls className="absolute right-[5%] top-5 z-20 md:right-[7%]" />
        {image && <ParallaxBackground image={image} />}
        <div className={`absolute inset-0 -z-10 ${image ? "bg-[radial-gradient(circle_at_82%_14%,rgba(110,231,183,.18),transparent_34%),linear-gradient(110deg,rgba(11,23,17,.93),rgba(11,23,17,.76)_60%,rgba(23,99,68,.55))]" : "bg-[radial-gradient(circle_at_82%_14%,rgba(110,231,183,.2),transparent_34%),linear-gradient(130deg,#0b1711,#176344)]"}`} />
        <Stagger immediate stagger={0.12} delay={0.12} className="mx-auto max-w-5xl">
          <StaggerItem><span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.2em] text-gold-light"><span className="h-px w-6 bg-gold-light" />{eyebrow}</span></StaggerItem>
          <StaggerItem><h1 className="mt-5 max-w-4xl font-serif text-5xl font-medium leading-[1.03] sm:text-6xl md:text-7xl">{title}</h1></StaggerItem>
          <StaggerItem><p className="mt-6 max-w-2xl text-sm leading-7 text-white/75">{intro}</p></StaggerItem>
          {lastUpdated && (
            <StaggerItem>
              <p className="mt-4 inline-flex rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[10px] font-semibold tracking-wider text-white/80">
                {lastUpdated}
              </p>
            </StaggerItem>
          )}
        </Stagger>
      </section>
      <section className="mx-auto grid w-[90%] max-w-5xl gap-8 py-12 md:grid-cols-[minmax(0,1fr)_260px] md:py-16">
        <div className="space-y-5">
          {sections.map((section, index) => (
            <Reveal key={section.heading} delay={(index % 4) * 0.06}><article className="flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card sm:flex-row">
              {cardImages?.[index] && <img className="h-44 w-full shrink-0 object-cover sm:h-auto sm:w-48" src={cardImages[index]} alt={section.heading} loading="lazy" />}
              <div className="p-6 sm:p-8">
                <span className="text-[9px] font-bold uppercase tracking-[.18em] text-emerald-700">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-forest">{section.heading}</h2>
                {section.body && <p className="mt-3 text-xs leading-7 text-muted">{section.body}</p>}
                {section.paragraphs?.map((paragraph, pIndex) => (
                  <p key={pIndex} className="mt-3 text-xs leading-7 text-muted">{paragraph}</p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
                    {section.bullets.map((bullet, bIndex) => (
                      <li key={bIndex} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article></Reveal>
          ))}
        </div>
        <aside className="h-fit rounded-3xl bg-emerald-50 p-6 shadow-glow md:sticky md:top-28">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-forest"><MapPin size={19} /></span>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-forest">Close to home.</h2>
          <p className="mt-2 text-xs leading-6 text-muted">Local property guidance across Ghazipur, Varanasi and Lucknow.</p>
          <div className="mt-5 flex flex-col gap-2">
            <Link className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-3 text-xs font-semibold text-white shadow-glow transition hover:-translate-y-0.5" href={contact ? "tel:+918299312391" : "/contact"}>{contact ? "Call our team" : "Talk to our team"}<ArrowRight size={15} /></Link>
            <Link className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-900/15 px-4 py-3 text-xs font-semibold text-forest transition hover:bg-white" href="/buy">Explore homes<ArrowRight size={15} /></Link>
          </div>
        </aside>
      </section>
      <SiteFooter />
      <FloatingContact />
    </main>
  );
}

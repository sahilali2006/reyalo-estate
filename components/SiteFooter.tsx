"use client";

import Link from "next/link";
import { FaEnvelope, FaPhoneAlt } from "react-icons/fa";
import { SocialLinks } from "@/components/SocialLinks";
import { useSiteContent } from "@/components/SiteContentProvider";

const footerLinks = [
  { label: "About Us", href: "/about-us" },
  { label: "Our Services", href: "/services" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Property Disclaimer", href: "/property-disclaimer" },
];

export function SiteFooter() {
  const content = useSiteContent();
  const phoneHref = `tel:${content.contactPhone.replace(/[^\d+]/g, "")}`;
  return (
    <footer className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b1711_0%,#103d2a_58%,#0b1711_100%)] px-[5%] pt-12 text-white md:px-[7%]">
      <div className="pointer-events-none absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="mx-auto grid max-w-7xl gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_.8fr_1.2fr_1.1fr]">
        <div>
          <Link className="inline-flex rounded-2xl transition hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light" href="/" aria-label={`${content.brandName} home`}>
            <img className="h-[76px] w-[86px] object-contain md:h-[88px] md:w-[100px]" src={content.logoUrl || "/logo.webp"} alt={content.brandName} />
          </Link>
          <p className="mt-3 max-w-xs font-serif text-base italic leading-6 text-white/70">{content.footerTagline}</p>
          <p className="mt-4 text-[9px] font-semibold uppercase tracking-[.16em] text-gold-light/80">{content.footerCities}</p>
          <SocialLinks className="mt-5" />
        </div>
        <div className="flex flex-col items-start gap-3 text-xs text-white/70">
          <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Find your place</strong>
          <Link className="transition hover:translate-x-1 hover:text-white" href="/buy">Buy a property</Link>
          <Link className="transition hover:translate-x-1 hover:text-white" href="/rent">Find a rental</Link>
          <Link className="transition hover:translate-x-1 hover:text-white" href="/contact">List your property</Link>
        </div>
        <div className="flex flex-col items-start gap-3 text-xs text-white/70">
          <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Get to know us</strong>
          <div className="grid w-full grid-cols-2 gap-x-4">
            <div className="flex flex-col items-start gap-3">
              <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/40">Company</span>
              {footerLinks.slice(0, 3).map((link) => <Link className="transition hover:translate-x-1 hover:text-white" href={link.href} key={link.href}>{link.label}</Link>)}
            </div>
            <div className="flex flex-col items-start gap-3">
              <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/40">Policies</span>
              {footerLinks.slice(3).map((link) => <Link className="transition hover:translate-x-1 hover:text-white" href={link.href} key={link.href}>{link.label}</Link>)}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-start gap-3 text-xs text-white/70">
          <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Contact our team</strong>
          <a className="inline-flex items-center gap-2 font-display text-base font-semibold text-white hover:text-gold-light" href={phoneHref}><FaPhoneAlt className="text-gold-light" aria-hidden="true" />{content.contactPhone}</a>
          <a className="inline-flex items-center gap-2 transition hover:text-white" href={`mailto:${content.contactEmail}`}><FaEnvelope className="text-gold-light" aria-hidden="true" />{content.contactEmail}</a>
          <a className="mt-2 rounded-full border border-gold-light/50 px-4 py-2.5 text-[10px] font-semibold text-gold-light transition hover:bg-gold-light hover:text-deep" href="/contact">Contact the Reyalo team</a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 py-4 text-[8px] text-white/45 sm:flex-row sm:items-center">
        <span>{content.copyrightText}</span>
        <span>Uttar Pradesh, India</span>
      </div>
    </footer>
  );
}

"use client";

import { useSiteContent } from "@/components/SiteContentProvider";

export function ContactDetails({ heading = false }: { heading?: boolean }) {
  const content = useSiteContent();
  if (heading) return <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.1] text-ink sm:text-5xl">Talk to {content.brandName}</h1>;

  const rows = [
    { label: "Contact", value: <>{content.brandName} Team</> },
    { label: "Mob no.", value: <a className="font-mono tracking-wide transition hover:text-forest" href={`tel:${content.contactPhone}`}>{content.contactPhone}</a> },
    { label: "WhatsApp", value: <a className="transition hover:text-forest" href={`https://wa.me/${content.whatsappPhone}?text=Hi%2C%20I%27d%20like%20to%20know%20about%20${encodeURIComponent(content.brandName)}%20properties`} target="_blank" rel="noreferrer">Chat with us on WhatsApp</a> },
    { label: "Email", value: <a className="break-all transition hover:text-forest" href={`mailto:${content.contactEmail}`}>{content.contactEmail}</a> },
    { label: "We work in", value: <>{content.footerCities},<br />Uttar Pradesh, India</> },
  ];
  return <dl className="mt-9 border-b border-gold/35">
    {rows.map(({ label, value }) => <div key={label} className="grid grid-cols-[96px_1fr] items-baseline gap-4 border-t border-gold/35 py-5 sm:grid-cols-[130px_1fr]">
      <dt className="text-[11px] font-medium uppercase tracking-[.16em] text-[#8f6420]">{label}</dt><dd className="text-base leading-7 text-ink">{value}</dd>
    </div>)}
  </dl>;
}

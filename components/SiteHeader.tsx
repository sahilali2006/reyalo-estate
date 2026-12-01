"use client";

import Link from "next/link";
import { MobileTabBar } from "@/components/MobileTabBar";
import { useSiteContent } from "@/components/SiteContentProvider";

export function SiteHeader() {
  const content = useSiteContent();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-gold-light/20 bg-[linear-gradient(110deg,#0b1711_0%,#176344_52%,#0b1711_100%)] text-white shadow-[0_16px_36px_-24px_rgba(0,0,0,.9)]">
        <div className="mx-auto flex h-[82px] w-[92%] max-w-7xl items-center justify-between md:h-[96px]">
          <Link className="flex shrink-0 items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light" href="/" aria-label={`${content.brandName} home`}>
            <img className="h-[68px] w-[78px] object-contain md:h-[84px] md:w-[96px]" src={content.logoUrl || "/logo.webp"} alt={content.brandName} />
          </Link>
          <nav className="hidden items-center gap-6 text-xs md:flex">
            <Link className="transition hover:text-gold-light" href="/buy">Buy</Link>
            <Link className="transition hover:text-gold-light" href="/rent">Rent</Link>
            <Link className="transition hover:text-gold-light" href="/services">Our Services</Link>
            <Link className="rounded-full bg-gradient-to-r from-gold-light to-gold px-4 py-2.5 font-semibold text-deep shadow-glow transition hover:brightness-110" href="/contact">Contact</Link>
          </nav>
          <Link className="rounded-full bg-gradient-to-r from-gold-light to-gold px-4 py-2.5 text-xs font-semibold text-deep shadow-glow transition hover:brightness-110 md:hidden" href="/#sell">List your property</Link>
        </div>
      </header>
      <MobileTabBar />
    </>
  );
}

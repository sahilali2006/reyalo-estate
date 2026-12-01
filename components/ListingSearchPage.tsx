"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bath, BedDouble, Film, Images, LoaderCircle, MapPin, Phone, Search, SlidersHorizontal, Ruler } from "lucide-react";
import { COMPANY_CALL_LINK, propertyWhatsappLink } from "@/lib/contact";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ParallaxBackground, Reveal, Stagger, fadeUp } from "@/components/motion";
import { FaWhatsapp } from "react-icons/fa";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { FloatingContact } from "@/components/FloatingContact";
import { SiteControls, useLanguage } from "@/components/LanguageProvider";

type Listing = { id: string; title: string; city: string; location: string; type: string; price: number; priceLabel: string; size: string; beds?: number; baths?: number; image: string; photoCount?: number; videoCount?: number; tag: string; ref?: string; description?: string; amenities?: string[] };
const exampleListings: Listing[] = [
  { id: "demo-buy-house", title: "The quiet corner house", city: "Lucknow", location: "Sushant Golf City", type: "House / Villa", price: 12500000, priceLabel: "₹1.25 Cr", size: "2,450 sq ft", beds: 4, baths: 4, image: "/images/house-corner.webp", tag: "Ready to move" },
  { id: "demo-buy-apartment", title: "A little closer to the Ganga", city: "Varanasi", location: "Assi", type: "Flat / Apartment", price: 8200000, priceLabel: "₹82 Lakh", size: "1,680 sq ft", beds: 3, baths: 3, image: "/images/apartment-varanasi.webp", tag: "Verified listing" },
  { id: "demo-rent-apartment", title: "Room for your next chapter", city: "Lucknow", location: "Indira Nagar", type: "Flat / Apartment", price: 28500, priceLabel: "₹28,500 / mo", size: "1,050 sq ft", beds: 2, baths: 2, image: "/images/apartment-rent.webp", tag: "For rent" },
  { id: "demo-rent-commercial", title: "A storefront on the move", city: "Ghazipur", location: "Ghazipur City", type: "Commercial space", price: 45000, priceLabel: "₹45,000 / mo", size: "920 sq ft", image: "/images/storefront.svg", tag: "High visibility" },
  { id: "demo-buy-plot", title: "A plot with room to grow", city: "Ghazipur", location: "Mahubia Bagh", type: "Plot / Land", price: 2450000, priceLabel: "₹24.5 Lakh", size: "1,800 sq ft", image: "/images/plot-land.webp", tag: "Verified location" },
];

function formatPrice(price: number, rent: boolean) {
  if (rent) return `${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price)} / mo`;
  if (price >= 10_000_000) return `₹${(price / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (price >= 100_000) return `₹${(price / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

function normalize(property: Record<string, any>, rent: boolean): Listing {
  return {
    id: String(property._id), title: property.title, city: property.city, location: property.locality,
    type: property.propertyType, price: property.expectedPrice, priceLabel: formatPrice(property.expectedPrice, rent),
    size: property.size, beds: property.bedrooms, baths: property.bathrooms,
    ref: property.referenceCode, description: property.description, amenities: Array.isArray(property.amenities) ? property.amenities : undefined,
    image: property.images?.[0]?.url || exampleListings[0].image,
    photoCount: Array.isArray(property.images) ? property.images.length : 1,
    videoCount: Array.isArray(property.videos) ? property.videos.length : 0,
    tag: property.featured ? "Featured" : rent ? "For rent" : "Verified listing",
  };
}

function SkeletonCard() {
  return <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white"><div className="h-56 animate-pulse motion-reduce:animate-none bg-gradient-to-r from-emerald-50 via-stone-100 to-emerald-50" /><div className="space-y-3 p-5"><div className="h-5 w-28 animate-pulse motion-reduce:animate-none rounded-full bg-emerald-100" /><div className="h-5 w-4/5 animate-pulse motion-reduce:animate-none rounded-full bg-stone-100" /><div className="h-3 w-2/3 animate-pulse motion-reduce:animate-none rounded-full bg-stone-100" /><div className="h-3 w-full animate-pulse motion-reduce:animate-none rounded-full bg-stone-100" /></div></div>;
}

export function ListingSearchPage({ mode }: { mode: "buy" | "rent" }) {
  const { lang } = useLanguage();
  const isRent = mode === "rent";
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All cities");
  const [type, setType] = useState("All property types");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingExamples, setUsingExamples] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ purpose: isRent ? "rent" : "sell", limit: "30", page: String(page), sort: sort === "newest" ? "newest" : sort });
      if (query.trim()) params.set("q", query.trim());
      if (city !== "All cities") params.set("city", city);
      if (type !== "All property types") params.set("type", type);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      const timeout = window.setTimeout(() => controller.abort(), 9000);
      try {
        const response = await fetch(`/api/properties?${params.toString()}`, { signal: controller.signal, cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data?.items)) throw new Error("Property search is temporarily unavailable.");
        if (active) {
          const nextItems = result.data.items.map((item: Record<string, any>) => normalize(item, isRent));
          setListings((current) => page === 1 ? nextItems : [...current, ...nextItems]);
          setHasMore((result.data.pagination?.pages || 1) > page);
          setUsingExamples(false);
        }
      } catch {
        if (!active) return;
        const sample = exampleListings.filter((item) => (isRent ? item.priceLabel.includes("/ mo") : !item.priceLabel.includes("/ mo")));
        setListings(sample);
        setHasMore(false);
        setUsingExamples(true);
        setError("Showing sample properties while the live listing service is unavailable.");
      } finally {
        window.clearTimeout(timeout);
        if (active) setLoading(false);
      }
    }, 220);
    return () => { active = false; window.clearTimeout(timer); controller.abort(); };
  }, [isRent, query, city, type, minPrice, maxPrice, sort, page]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let result = listings.filter((item) =>
      (city === "All cities" || item.city === city) &&
      (type === "All property types" || item.type === type) &&
      (!needle || `${item.title} ${item.city} ${item.location} ${item.type}`.toLowerCase().includes(needle)) &&
      (!minPrice || item.price >= Number(minPrice)) && (!maxPrice || item.price <= Number(maxPrice)));
    if (sort === "price-low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-high") result = [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [listings, query, city, type, minPrice, maxPrice, sort]);

  return (
    <main className="min-h-screen bg-paper font-body text-ink">
      <SiteHeader />
      <section className="relative isolate overflow-hidden bg-deep px-[5%] py-16 text-white sm:py-20">
        <SiteControls className="absolute right-[5%] top-5 z-20 md:right-[7%]" />
        <ParallaxBackground image={isRent ? "/images/rent-banner.webp" : "/images/buy-banner.webp"} />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_12%,rgba(52,211,153,.22),transparent_35%),linear-gradient(105deg,rgba(11,23,17,.92),rgba(11,23,17,.74)_60%,rgba(23,99,68,.5))]" />
        <Stagger immediate stagger={0.12} delay={0.12} className="mx-auto max-w-7xl">
          <motion.p variants={fadeUp} className="text-[9px] font-bold uppercase tracking-[.2em] text-gold-light">{isRent ? "Find a rental" : "Find your place"}</motion.p>
          <motion.h1 variants={fadeUp} className="mt-4 font-serif text-5xl font-medium leading-tight sm:text-6xl">{isRent ? <>Rent a place<br /><em>that feels like home.</em></> : <>Find a home<br /><em>to call your own.</em></>}</motion.h1>
          <motion.p variants={fadeUp} className="mt-4 max-w-xl text-sm leading-7 text-white/70">{isRent ? "Explore rentals across Ghazipur, Varanasi and Lucknow. Filter by neighbourhood, type and monthly budget." : "Explore homes, land and commercial spaces across Ghazipur, Varanasi and Lucknow."}</motion.p>
        </Stagger>
      </section>
      <section className="mx-auto w-[90%] max-w-7xl py-10 md:py-14">
        <Reveal y={20} className="rounded-3xl border border-stone-200/80 bg-white p-4 shadow-card sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-forest"><SlidersHorizontal size={16} /> Refine your search</div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <label className="flex items-center gap-2 rounded-full border border-stone-200 px-4 text-forest focus-within:border-emerald-500 focus-within:shadow-glow lg:col-span-2"><Search size={17} /><input className="h-11 min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-slate-400" placeholder="Search city, area or property" value={query} onChange={(event) => { setPage(1); setQuery(event.target.value); }} aria-label="Search properties" /></label>
            <select className="h-11 rounded-full border border-stone-200 bg-white px-4 text-xs text-ink outline-none focus:border-emerald-500" value={city} onChange={(event) => { setPage(1); setCity(event.target.value); }} aria-label="Filter by city"><option value="All cities">All cities</option><option value="Ghazipur">Ghazipur</option><option value="Varanasi">Varanasi</option><option value="Lucknow">Lucknow</option></select>
            <select className="h-11 rounded-full border border-stone-200 bg-white px-4 text-xs text-ink outline-none focus:border-emerald-500" value={type} onChange={(event) => { setPage(1); setType(event.target.value); }} aria-label="Filter by property type"><option value="All property types">All property types</option><option value="House / Villa">House / Villa</option><option value="Flat / Apartment">Flat / Apartment</option><option value="Plot / Land">Plot / Land</option><option value="Commercial space">Commercial space</option></select>
            <input className="h-11 rounded-full border border-stone-200 px-4 text-xs outline-none focus:border-emerald-500" inputMode="numeric" type="number" min="0" placeholder={isRent ? "Min monthly ₹" : "Min budget ₹"} value={minPrice} onChange={(event) => { setPage(1); setMinPrice(event.target.value); }} aria-label="Minimum price" />
            <input className="h-11 rounded-full border border-stone-200 px-4 text-xs outline-none focus:border-emerald-500" inputMode="numeric" type="number" min="0" placeholder={isRent ? "Max monthly ₹" : "Max budget ₹"} value={maxPrice} onChange={(event) => { setPage(1); setMaxPrice(event.target.value); }} aria-label="Maximum price" />
          </div>
          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:items-center">
            <p className="text-[10px] text-muted">{loading ? "Finding matching properties…" : `${visible.length} ${visible.length === 1 ? "property" : "properties"} found`}</p>
            <label className="flex items-center gap-2 text-[10px] font-semibold text-muted">Sort by <select className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-xs text-forest outline-none focus:border-emerald-500" value={sort} onChange={(event) => { setPage(1); setSort(event.target.value); }}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          </div>
        </Reveal>
        {usingExamples && error && <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[10px] text-amber-800">{error}</p>}
        {loading && page === 1 ? <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} />)}</div> : visible.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((item, index) => <motion.article key={item.id} layout="position" initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -6, transition: { duration: 0.25 } }} className="group overflow-hidden rounded-3xl border border-stone-200/80 bg-white transition-shadow duration-300 hover:shadow-card">
              <Link href={`/property/${item.id}`} className="relative block h-56 overflow-hidden bg-emerald-50" aria-label={`View details of ${item.title}`}><img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={item.image} alt={item.title} loading="lazy" /><span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.1em] text-forest shadow-sm">{item.tag}</span>{((item.photoCount || 0) > 1 || (item.videoCount || 0) > 0) && <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-deep/75 px-2.5 py-1 text-[9px] font-semibold text-white backdrop-blur">{(item.photoCount || 0) > 1 && <span className="inline-flex items-center gap-1"><Images size={11} />{item.photoCount}</span>}{(item.videoCount || 0) > 0 && <span className="inline-flex items-center gap-1"><Film size={11} />Video</span>}</span>}</Link>
              <div className="p-5"><p className="font-display text-lg font-bold tracking-tight text-forest">{item.priceLabel}</p><h2 className="mt-1.5 font-serif text-xl font-semibold leading-tight text-ink"><Link className="transition hover:text-forest" href={`/property/${item.id}`}>{item.title}</Link></h2><p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted"><MapPin className="text-gold" size={14} />{item.location}, {item.city}</p><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-100 pt-3 text-[9px] text-slate-600"><span className="flex items-center gap-1.5">{item.type}</span>{item.beds && <span className="flex items-center gap-1.5"><BedDouble size={14} />{item.beds} beds</span>}{item.baths && <span className="flex items-center gap-1.5"><Bath size={14} />{item.baths} baths</span>}<span className="flex items-center gap-1.5"><Ruler size={14} />{item.size}</span></div><div className="mt-5 flex gap-2"><Link className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-4 py-3 text-xs font-semibold text-white shadow-glow transition hover:bg-emerald-800" href={`/property/${item.id}`}>View details <ArrowRight size={15} /></Link><a className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white transition hover:brightness-105" href={propertyWhatsappLink({ title: item.title, ref: item.ref, listingType: isRent ? "rent" : "sell", type: item.type, location: item.location, city: item.city, priceLabel: item.priceLabel, size: item.size, beds: item.beds, baths: item.baths, amenities: item.amenities, description: item.description, lang })} target="_blank" rel="noreferrer" aria-label={`Ask about ${item.title} on WhatsApp`}><FaWhatsapp size={20} /></a><a className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-forest/20 text-forest transition hover:bg-emerald-50" href={COMPANY_CALL_LINK} aria-label={`Call about ${item.title}`}><Phone size={16} /></a></div></div>
            </motion.article>)}
          </div>
        ) : <div className="mt-6 rounded-3xl bg-emerald-50 px-5 py-14 text-center"><h2 className="font-serif text-2xl text-forest">No matching places found.</h2><p className="mt-2 text-xs text-muted">Adjust a filter or clear the search to see more listings.</p><button className="mt-5 rounded-full border border-forest/20 px-5 py-2.5 text-xs font-semibold text-forest transition hover:bg-white" onClick={() => { setPage(1); setQuery(""); setCity("All cities"); setType("All property types"); setMinPrice(""); setMaxPrice(""); setSort("newest"); }}>Clear filters</button></div>}
        {hasMore && <div className="mt-8 text-center"><button disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-white px-6 py-3 text-xs font-semibold text-forest transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60" onClick={() => setPage((current) => current + 1)}>{loading ? <><LoaderCircle className="animate-spin" size={15} /> Loading more</> : <>Load more places <ArrowRight size={15} /></>}</button></div>}
      </section>
      <SiteFooter />
      <FloatingContact />
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Images,
  MapPin,
  Ruler,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { FaEnvelope, FaPhoneAlt } from "react-icons/fa";
import { FloatingContact } from "@/components/FloatingContact";
import { SiteControls, useLanguage } from "@/components/LanguageProvider";
import { MediaPicker } from "@/components/MediaPicker";
import { COMPANY_CALL_LINK, propertyWhatsappLink } from "@/lib/contact";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SocialLinks } from "@/components/SocialLinks";
import { AnimatePresence, motion } from "framer-motion";
import { ParallaxBackground, Reveal, Stagger, StaggerItem, fadeUp } from "@/components/motion";

type Listing = {
  id: string;
  title: string;
  location: string;
  city: string;
  price: number;
  priceLabel: string;
  beds?: number;
  baths?: number;
  area: string;
  type: string;
  listingType?: "sell" | "rent";
  tag: string;
  image: string;
  images?: string[];
  videos?: string[];
  ref?: string;
  description?: string;
  amenities?: string[];
};

const sampleListings: Listing[] = [
  {
    id: "RE-1048",
    title: "The quiet corner house",
    location: "Sushant Golf City",
    city: "Lucknow",
    price: 12500000,
    priceLabel: "₹1.25 Cr",
    beds: 4,
    baths: 4,
    area: "2,450 sq ft",
    type: "House",
    tag: "Ready to move",
    image:
      "/images/house-corner.webp",
  },
  {
    id: "RE-1036",
    title: "A little closer to the Ganga",
    location: "Assi, Varanasi",
    city: "Varanasi",
    price: 8200000,
    priceLabel: "₹82 Lakh",
    beds: 3,
    baths: 3,
    area: "1,680 sq ft",
    type: "Apartment",
    tag: "Owner listed",
    image:
      "/images/apartment-varanasi.webp",
  },
  {
    id: "RE-1021",
    title: "A plot with room to grow",
    location: "Mahubia Bagh",
    city: "Ghazipur",
    price: 2450000,
    priceLabel: "₹24.5 Lakh",
    area: "1,800 sq ft",
    type: "Plot",
    tag: "Verified location",
    image:
      "/images/plot-land.webp",
  },
  {
    id: "RE-1009",
    title: "Light-filled family home",
    location: "Rohania, Varanasi",
    city: "Varanasi",
    price: 6800000,
    priceLabel: "₹68 Lakh",
    beds: 3,
    baths: 2,
    area: "1,420 sq ft",
    type: "House",
    tag: "New listing",
    image:
      "/images/house-family.webp",
  },
  {
    id: "RE-0984",
    title: "Room for your next chapter",
    location: "Indira Nagar",
    city: "Lucknow",
    price: 28500,
    priceLabel: "₹28,500 / mo",
    beds: 2,
    baths: 2,
    area: "1,050 sq ft",
    type: "Apartment",
    tag: "For rent",
    image:
      "/images/apartment-rent.webp",
  },
  {
    id: "RE-0962",
    title: "A storefront on the move",
    location: "Ghazipur City",
    city: "Ghazipur",
    price: 45000,
    priceLabel: "₹45,000 / mo",
    area: "920 sq ft",
    type: "Commercial",
    tag: "High visibility",
    image:
      "/images/storefront.svg",
  },
];

const cities = ["All cities", "Ghazipur", "Varanasi", "Lucknow"];
const categories = ["All homes", "House", "Apartment", "Plot", "Commercial"];

function formatPrice(price: number, listingType: "sell" | "rent") {
  if (listingType === "rent") {
    return `${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price)} / mo`;
  }
  if (price >= 10_000_000) return `₹${(price / 10_000_000).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (price >= 100_000) return `₹${(price / 100_000).toFixed(1).replace(/\.0$/, "")} Lakh`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

function normalizeProperty(property: Record<string, any>): Listing {
  const type = property.propertyType as string;
  return {
    id: String(property._id),
    title: property.title,
    location: property.locality,
    city: property.city,
    price: property.expectedPrice,
    priceLabel: formatPrice(property.expectedPrice, property.listingType),
    beds: property.bedrooms,
    baths: property.bathrooms,
    area: property.size,
    type: type.includes("House") ? "House" : type.includes("Flat") || type.includes("Apartment") ? "Apartment" : type.includes("Plot") || type.includes("Land") ? "Plot" : type.includes("Commercial") || type.includes("Shop") || type.includes("Office") ? "Commercial" : type,
    listingType: property.listingType,
    ref: property.referenceCode,
    description: property.description,
    amenities: Array.isArray(property.amenities) ? property.amenities : undefined,
    tag: property.featured ? "Featured" : property.listingType === "rent" ? "For rent" : "Verified listing",
    image: property.images?.[0]?.url || sampleListings[0].image,
    images: Array.isArray(property.images) && property.images.length
      ? property.images.map((item: { url: string }) => item.url)
      : [sampleListings[0].image],
    videos: Array.isArray(property.videos) ? property.videos.map((item: { url: string }) => item.url) : [],
  };
}

const pillButton =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2";
const greenButton = `${pillButton} bg-forest px-5 py-3 text-xs text-white shadow-glow hover:bg-emerald-800 hover:shadow-card`;

function Brand() {
  return (
    <a className="flex shrink-0 items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light" href="#home" aria-label="Reyalo Estate home">
      <img className="h-[68px] w-[78px] object-contain md:h-[84px] md:w-[96px]" src="/logo.webp" alt="Reyalo Estate" />
    </a>
  );
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2.5 text-[9px] font-bold uppercase tracking-[.18em] ${
        light ? "text-gold-light" : "text-forest"
      }`}
    >
      <span className={`h-px w-5 ${light ? "bg-gold-light" : "bg-forest"}`} />
      {children}
    </div>
  );
}

function PropertyCard({
  item,
  onSelect,
  saved,
  onSave,
  index = 0,
}: {
  item: Listing;
  index?: number;
  onSelect: (item: Listing) => void;
  saved: boolean;
  onSave: () => void;
}) {
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -6, transition: { duration: 0.25 } }} className="group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition-shadow duration-300 hover:shadow-card">
      <button
        className="relative block h-56 w-full bg-cover bg-center text-left"
        onClick={() => onSelect(item)}
        aria-label={`View ${item.title}`}
        style={{ backgroundImage: `url(${item.image})` }}
      >
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.1em] text-forest shadow-sm">
          {item.tag}
        </span>
        {((item.images?.length || 0) > 1 || (item.videos?.length || 0) > 0) && (
          <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-deep/75 px-2.5 py-1 text-[9px] font-semibold text-white backdrop-blur">
            {(item.images?.length || 0) > 1 && <span className="inline-flex items-center gap-1"><Images size={11} />{item.images?.length}</span>}
            {(item.videos?.length || 0) > 0 && <span className="inline-flex items-center gap-1"><Film size={11} />Video</span>}
          </span>
        )}
      </button>
      <button
        className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
          saved ? "text-rose-600" : "text-slate-600"
        }`}
        onClick={onSave}
        aria-label={saved ? "Remove from saved" : "Save property"}
      >
        <motion.span key={String(saved)} className="grid place-items-center" initial={{ scale: saved ? 0.3 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 11 }}><Heart className={saved ? "fill-current" : ""} size={17} /></motion.span>
      </button>
      <div className="p-5">
        <p className="font-display text-lg font-bold tracking-tight text-forest">{item.priceLabel}</p>
        <button
          className="mt-1.5 text-left font-serif text-xl font-semibold leading-tight text-ink transition hover:text-forest"
          onClick={() => onSelect(item)}
        >
          {item.title}
        </button>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
          <MapPin className="text-gold" size={14} />
          {item.location}, {item.city}
        </p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-100 pt-3 text-[9px] text-slate-600">
          {item.beds && <span className="flex items-center gap-1.5"><BedDouble size={14} />{item.beds} beds</span>}
          {item.baths && <span className="flex items-center gap-1.5"><Bath size={14} />{item.baths} baths</span>}
          <span className="flex items-center gap-1.5"><Ruler size={14} />{item.area}</span>
        </div>
      </div>
    </motion.article>
  );
}

function ModalShell({
  children,
  onClose,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.section
        className={`relative max-h-[92vh] w-full overflow-auto rounded-3xl bg-paper shadow-card ${
          wide ? "max-w-3xl" : "max-w-lg"
        }`}
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, y: 44, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
      >
        <button
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-md transition hover:rotate-90 hover:shadow-glow"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>
        {children}
      </motion.section>
    </motion.div>
  );
}

export default function Home() {
  const { lang } = useLanguage();
  const [propertyListings, setPropertyListings] = useState(sampleListings);
  const [purpose, setPurpose] = useState("Buy");
  const [city, setCity] = useState("All cities");
  const [category, setCategory] = useState("All homes");
  const [query, setQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [visitListing, setVisitListing] = useState<Listing | null>(null);
  const [visitSubmitted, setVisitSubmitted] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [formBusy, setFormBusy] = useState(false);
  const [submissionReference, setSubmissionReference] = useState("");
  const [ownerPhotos, setOwnerPhotos] = useState<File[]>([]);
  const [ownerVideos, setOwnerVideos] = useState<File[]>([]);
  const [visitError, setVisitError] = useState("");
  const [visitBusy, setVisitBusy] = useState(false);
  const [visitReference, setVisitReference] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/properties?limit=30")
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((result) => {
        if (active && result?.success && Array.isArray(result.data?.items)) {
          setPropertyListings(result.data.items.map(normalizeProperty));
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const filtered = useMemo(
    () =>
      propertyListings.filter(
        (item) =>
          (city === "All cities" || item.city === city) &&
          (category === "All homes" || item.type === category) &&
          (!query ||
            `${item.title} ${item.city} ${item.location} ${item.type}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (purpose === "Commercial"
            ? item.type === "Commercial"
            : purpose === "Rent"
              ? (item.listingType ? item.listingType === "rent" : item.priceLabel.includes("/ mo"))
              : (item.listingType ? item.listingType === "sell" : !item.priceLabel.includes("/ mo"))) &&
          (!minPrice || item.price >= Number(minPrice)) &&
          (!maxPrice || item.price <= Number(maxPrice)),
      ).sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : 0),
    [propertyListings, city, category, query, purpose, minPrice, maxPrice, sort],
  );

  useEffect(() => {
    setSelectedMediaIndex(0);
  }, [selected]);

  async function submitOwnerListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setFormBusy(true);
    try {
      const formData = new FormData(event.currentTarget);
      formData.delete("photos");
      formData.delete("videos");
      ownerPhotos.forEach((file) => formData.append("photos", file));
      ownerVideos.forEach((file) => formData.append("videos", file));
      const response = await fetch("/api/properties", { method: "POST", body: formData });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "Could not send the property details.");
      setSubmissionReference(result.data.referenceCode);
      setOwnerPhotos([]);
      setOwnerVideos([]);
      setSubmitted(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not send the property details.");
    } finally {
      setFormBusy(false);
    }
  }

  async function submitVisitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!visitListing) return;
    setVisitError("");
    setVisitBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: visitListing.id,
          name: form.get("name"),
          phone: form.get("phone"),
          preferredDate: form.get("preferredDate"),
          preferredTime: form.get("preferredTime"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "Could not request this visit.");
      setVisitReference(result.data.referenceCode);
      setVisitSubmitted(true);
    } catch (error) {
      setVisitError(error instanceof Error ? error.message : "Could not request this visit.");
    } finally {
      setVisitBusy(false);
    }
  }

  const toggleSave = (id: string) => {
    setSaved((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  };

  return (
    <main className="overflow-hidden bg-paper font-body text-ink">
      <div className="flex min-h-9 items-center justify-between gap-4 bg-deep px-[5%] text-[10px] tracking-wide text-white/80 md:px-[7%]">
        <span>Thoughtful property advice, right here in Uttar Pradesh</span>
        <span className="hidden items-center gap-2 sm:flex">
          Have a question?
          <a className="inline-flex items-center gap-1.5 text-gold-light" href="tel:+918299312391">
            <FaPhoneAlt aria-hidden="true" /> +91 82993 12391
          </a>
        </span>
      </div>

      <header className="sticky top-0 z-40 flex h-[82px] items-center justify-between border-b border-gold-light/20 bg-[linear-gradient(110deg,#0b1711_0%,#176344_52%,#0b1711_100%)] px-[5%] text-white shadow-[0_16px_36px_-24px_rgba(0,0,0,.9)] md:h-[96px] md:px-[7%]">
        <Brand />
        <nav className="hidden items-center gap-7 md:flex">
          <a className="text-sm text-white/90 transition hover:text-gold-light" href="/buy">Buy</a>
          <a className="text-sm text-white/90 transition hover:text-gold-light" href="/rent">Rent</a>
          <a className="text-sm text-white/90 transition hover:text-gold-light" href="#sell" onClick={() => setFormOpen(true)}>Sell</a>
          <a className="text-sm text-white/90 transition hover:text-gold-light" href="#about">Our story</a>
        </nav>
        <div className="flex items-center gap-5">
          <a className="hidden items-center gap-2 text-xs font-semibold text-white lg:inline-flex" href="tel:+918299312391">
            <FaPhoneAlt className="text-gold-light" aria-hidden="true" /> +91 82993 12391
          </a>
          <button className={`${pillButton} bg-gradient-to-r from-gold-light to-gold px-4 py-2.5 text-xs text-deep shadow-glow hover:brightness-110 sm:px-5 sm:py-3`} onClick={() => setFormOpen(true)}>
            List your property <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <section className="relative isolate min-h-[610px] overflow-hidden bg-deep text-white" id="home">
        <SiteControls className="absolute right-[5%] top-5 z-20 md:right-[7%]" />
        <ParallaxBackground image="/images/hero.webp" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep/95 via-deep/70 to-deep/15" />
        <div className="mx-auto w-[90%] max-w-6xl pb-28 pt-20 md:pb-24 md:pt-24">
          <Stagger immediate stagger={0.14} delay={0.15} className="max-w-3xl">
            <StaggerItem><Eyebrow light>A more personal way to find home</Eyebrow></StaggerItem>
            <motion.h1 variants={fadeUp} className="mt-6 font-serif text-5xl font-medium leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Find a place<br />that feels like <em className="text-gold-light">yours.</em>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-sm leading-7 text-white/80">
              Good homes. Good people. A little more local knowledge.
              <br className="hidden sm:block" /> Let’s find the right place to begin.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 max-w-3xl rounded-3xl border border-white/50 bg-white p-3 text-ink shadow-[0_24px_75px_-28px_rgba(16,185,129,.55),0_30px_70px_-35px_rgba(218,190,111,.65)] sm:p-5">
              <div className="flex gap-2 border-b border-stone-100 px-1 pb-3">
                {["Buy", "Rent", "Commercial"].map((tab) => (
                  <button
                    key={tab}
                    className={`${pillButton} relative isolate px-4 py-2 text-[11px] ${purpose === tab ? "text-white" : "text-slate-500 hover:bg-emerald-50 hover:text-forest"}`}
                    onClick={() => setPurpose(tab)}
                  >
                    {purpose === tab && <motion.span layoutId="hero-tab" className="absolute inset-0 -z-10 rounded-full bg-forest shadow-glow" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    {tab}
                  </button>
                ))}
              </div>
              <div className="grid gap-2 pt-3 sm:grid-cols-[minmax(0,1fr)_170px_auto]">
                <label className="flex min-h-12 items-center gap-2.5 rounded-full border border-stone-200 px-4 text-forest focus-within:border-emerald-500 focus-within:shadow-glow">
                  <Search size={18} />
                  <input
                    className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-slate-400"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Try ‘a sunny 3 bed in Varanasi’"
                    aria-label="Search properties"
                  />
                </label>
                <label className="flex min-h-12 items-center gap-2 rounded-full border border-stone-200 px-4 text-gold focus-within:border-emerald-500">
                  <MapPin size={17} />
                  <select className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Choose a city">
                    {cities.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </label>
                <a className={`${greenButton} min-h-12 px-5`} href={purpose === "Rent" ? "/rent" : "/buy"}>
                  <Search size={17} /> <span>Find a home</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-2 pt-3 text-[9px] text-slate-400">
                <span>Popular:</span>
                {["Varanasi", "Lucknow", "Ghazipur"].map((name) => (
                  <button className="rounded-full px-2 py-1 text-slate-600 transition hover:bg-emerald-50 hover:text-forest" key={name} onClick={() => setCity(name)}>{name}</button>
                ))}
              </div>
            </motion.div>
          </Stagger>
        </div>
        <div className="absolute bottom-9 right-[7%] hidden items-center gap-3 text-[8px] uppercase tracking-[.14em] text-white sm:flex">
          <span className="font-serif text-2xl italic text-gold-light">01</span>
          <span>Homes selected<br />with care</span>
          <span className="h-px w-12 bg-gold-light" />
        </div>
        <div className="absolute bottom-5 right-[7%] hidden items-center gap-1.5 text-[9px] text-white/75 sm:flex">
          <MapPin size={13} /> Varanasi, Uttar Pradesh
        </div>
      </section>

      <Stagger as="section" stagger={0.12} className="grid gap-5 border-b border-emerald-950/5 bg-emerald-50/70 px-[5%] py-7 sm:grid-cols-2 lg:grid-cols-4 lg:px-[7%]">
        <motion.p variants={fadeUp} className="font-serif text-lg leading-tight text-forest">Rooted here.<br /><strong>Ready to help.</strong></motion.p>
        {[
          ["✳", "Local, by nature", "We know these neighbourhoods"],
          ["⌂", "People over paperwork", "A simpler way to find your place"],
          ["↗", "Here for the whole move", "From first look to key handover"],
        ].map(([icon, title, caption]) => (
          <motion.div variants={fadeUp} className="flex items-center gap-3 border-emerald-900/10 sm:border-l sm:pl-5" key={title}>
            <span className="font-serif text-2xl text-gold">{icon}</span>
            <span><strong className="block text-[10px] font-semibold text-forest">{title}</strong><small className="mt-1 block text-[9px] text-muted">{caption}</small></span>
          </motion.div>
        ))}
      </Stagger>

      <section className="px-[5%] py-16 md:px-[7%] md:py-24" id="properties">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>A few places to start</Eyebrow>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-forest sm:text-5xl">Homes with a little<br /><em>something about them.</em></h2>
          </div>
          <a className="inline-flex w-fit items-center gap-3 rounded-full border border-emerald-900/15 px-5 py-3 text-[10px] font-semibold text-forest transition hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-glow" href={purpose === "Rent" ? "/rent" : "/buy"}>
            See every property <ArrowRight size={16} />
          </a>
        </Reveal>
        <Reveal delay={0.1} className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                className={`${pillButton} relative isolate border px-4 py-2.5 text-[10px] ${category === item ? "border-forest text-white" : "border-stone-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-glow"}`}
                onClick={() => setCategory(item)}
              >
                {category === item && <motion.span layoutId="category-pill" className="absolute inset-0 -z-10 rounded-full bg-forest shadow-glow" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                {item}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input className="h-10 w-36 rounded-full border border-stone-200 bg-white px-4 text-[10px] outline-none focus:border-emerald-500" type="number" min="0" placeholder="Min. price ₹" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} aria-label="Minimum price" />
            <input className="h-10 w-36 rounded-full border border-stone-200 bg-white px-4 text-[10px] outline-none focus:border-emerald-500" type="number" min="0" placeholder="Max. price ₹" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} aria-label="Maximum price" />
            <label className="flex h-10 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-[10px] text-muted">Sort<select className="bg-transparent font-semibold text-forest outline-none" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
            <p className="w-full text-[10px] text-muted sm:w-auto">{filtered.length} thoughtfully chosen places</p>
          </div>
        </Reveal>
        {filtered.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>{filtered.map((item, index) => (
              <PropertyCard key={item.id} index={index} item={item} onSelect={setSelected} saved={saved.includes(item.id)} onSave={() => toggleSave(item.id)} />
            ))}</AnimatePresence>
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-3xl bg-emerald-50 px-5 py-12 text-center">
            <strong className="font-serif text-2xl text-forest">No places found just yet.</strong>
            <span className="text-xs text-muted">Try another city or category and we’ll keep looking.</span>
            <button className={greenButton} onClick={() => { setCity("All cities"); setCategory("All homes"); setQuery(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setPurpose("Buy"); }}>Clear search</button>
          </div>
        )}
        <a className="mx-auto mt-8 inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-forest transition hover:bg-emerald-50 hover:shadow-glow" href="#properties">
          Explore all {purpose.toLowerCase()} properties <ArrowRight size={16} />
        </a>
      </section>

      <section className="overflow-hidden bg-emerald-50/60" id="about">
        <div className="grid md:grid-cols-2">
          <Reveal x={-40} y={0} className="relative min-h-[340px] md:min-h-[520px]">
            <img className="absolute inset-0 h-full w-full object-cover" src="/images/about-team.webp" alt="Sunlit home with a welcoming courtyard" />
            <div className="absolute inset-0 bg-gradient-to-t from-deep/65 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-[7%] right-[7%] flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-deep/75 px-4 py-2 font-serif text-sm italic text-white backdrop-blur">A home is more than an address.</span>
              <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-forest shadow-sm">Ghazipur · Varanasi · Lucknow</span>
            </div>
          </Reveal>
          <Reveal x={40} y={0} delay={0.12} className="flex flex-col justify-center px-[7%] py-14 md:px-[10%] md:py-20">
            <Eyebrow>Our story</Eyebrow>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-forest sm:text-5xl">We know a house<br />is never <em>just a house.</em></h2>
            <p className="mt-5 max-w-lg text-xs leading-6 text-muted">It’s Sunday mornings, a longer table, and the quiet relief of holding the first key of your own. We built Reyalo Estate because finding a home, plot, or rental in Uttar Pradesh shouldn’t mean chasing outdated listings or unverified promises.</p>
            <p className="mt-3 max-w-lg text-xs leading-6 text-muted">As a local team working on the ground across Ghazipur, Varanasi, and Lucknow, we listen first, review every submission before it goes live, and stay beside you from the first call to the moment you walk in.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a className={greenButton} href="/about-us">Read our full story <ArrowRight size={15} /></a>
              <a className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white/80 px-5 py-3 text-xs font-semibold text-forest transition hover:bg-white hover:shadow-glow" href="/contact">Talk to our team <ArrowRight size={15} /></a>
            </div>
            <p className="mt-7 font-serif text-sm italic text-muted">Your neighbourhood property people <span className="ml-2 not-italic text-gold">✳</span></p>
          </Reveal>
        </div>

        <div className="border-t border-emerald-900/10 bg-white/70 px-[5%] py-10 md:px-[7%] md:py-12">
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
            {[
              {
                Icon: ShieldCheck,
                label: "01 / TRUSTED REVIEW",
                title: "Every listing checked",
                body: "Owner submissions are reviewed by our team before appearing in public search, keeping details clear and reliable.",
              },
              {
                Icon: Film,
                label: "02 / CLEAR PREVIEWS",
                title: "Multi-photo & video tours",
                body: "Browse multiple photos and walkthrough videos so you get a real feel for the space before booking a site visit.",
              },
              {
                Icon: MapPin,
                label: "03 / LOCAL GUIDANCE",
                title: "On-ground in 3 cities",
                body: "Dedicated local support across Ghazipur, Varanasi, and Lucknow—from shortlisted visits to final discussions.",
              },
            ].map(({ Icon, label, title, body }) => (
              <div key={label} className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-[.16em] text-emerald-700">{label}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-forest"><Icon size={17} /></span>
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-forest">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[5%] py-16 md:px-[7%] md:py-24">
        <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><Eyebrow>Places we call home</Eyebrow><h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-forest sm:text-5xl">Local looks good<br /><em>on you.</em></h2></div>
          <p className="max-w-xs text-xs leading-6 text-muted">From the old lanes of Varanasi to a quieter corner in Lucknow, we’ll help you find your kind of place.</p>
        </Reveal>
        <Stagger stagger={0.14} className="mt-7 grid gap-4 md:grid-cols-3">
          {[
            { name: "Varanasi", count: "18 places to explore", image: "/images/city-varanasi.webp" },
            { name: "Lucknow", count: "12 places to explore", image: "/images/city-lucknow.webp" },
            { name: "Ghazipur", count: "9 places to explore", image: "/images/city-ghazipur.webp" },
          ].map((item, index) => (
            <motion.button variants={fadeUp} whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }}
              className="group relative flex h-56 flex-col justify-between overflow-hidden rounded-3xl bg-cover bg-center p-5 text-left text-white shadow-card transition duration-300  hover:shadow-glow sm:h-64"
              key={item.name}
              onClick={() => { setCity(item.name); document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" }); }}
              style={{ backgroundImage: `linear-gradient(0deg,rgba(11,23,17,.78),rgba(11,23,17,.05)),url(${item.image})` }}
            >
              <span className="text-[8px] tracking-[.16em] text-white/80">0{index + 1} / UTTAR PRADESH</span>
              <span className="flex items-end justify-between">
                <span><strong className="block font-serif text-3xl font-medium">{item.name}</strong><small className="mt-1 block text-[9px] text-white/75">{item.count}</small></span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-white/70 transition group-hover:border-transparent group-hover:bg-gold group-hover:text-deep"><ArrowRight size={17} /></span>
              </span>
            </motion.button>
          ))}
        </Stagger>
      </section>

      <section className="grid overflow-hidden bg-forest text-white md:grid-cols-2" id="sell">
        <Reveal x={-40} y={0} className="flex flex-col items-start justify-center px-[8%] py-14 md:px-[14%] md:py-16">
          <Eyebrow light>For owners, too</Eyebrow>
          <h2 className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-5xl">Ready for your<br /><em className="text-gold-light">next chapter?</em></h2>
          <p className="mt-4 max-w-sm text-xs leading-6 text-white/75">Tell us a little about your property. We’ll take it from there — no account, no long forms, no fuss.</p>
          <button className={`${pillButton} mt-6 bg-gradient-to-r from-gold-light to-[#c2a15d] px-5 py-3.5 text-xs font-bold text-deep shadow-glow hover:brightness-105`} onClick={() => { setFormOpen(true); setSubmitted(false); }}>
            Tell us about your property <ArrowRight size={16} />
          </button>
          <small className="mt-3 text-[9px] text-white/65">Just 2–3 minutes · No registration needed</small>
        </Reveal>
        <Reveal x={40} y={0} delay={0.12} className="relative min-h-[280px] md:min-h-[420px]">
          <img className="absolute inset-0 h-full w-full object-cover" src="/images/sell-property.webp" alt="Beautiful modern home ready for its next owner" />
          <motion.div initial={{ scale: 0, rotate: -40, opacity: 0 }} whileInView={{ scale: 1, rotate: -5, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.5 }} className="absolute bottom-5 right-5 grid h-28 w-28 place-content-center rounded-full border border-gold bg-paper text-center font-serif text-sm leading-tight text-forest shadow-glow">
            Good things<br /><em>start here.</em><small className="mt-2 font-body text-[6px] tracking-[.2em]">REYALO ESTATE</small>
          </motion.div>
        </Reveal>
      </section>

      <section className="bg-emerald-50/70 px-5 py-14 text-center md:py-16">
        <Reveal>
        <span className="font-serif text-6xl leading-none text-gold">“</span>
        <blockquote className="mx-auto mt-1 max-w-2xl font-serif text-2xl leading-relaxed text-forest sm:text-3xl">The right place doesn’t just fit your life.<br className="hidden sm:block" /> It makes a little more room for it.</blockquote>
        <p className="mt-5 text-[8px] font-semibold tracking-[.2em] text-muted">THE REYALO WAY · FIND. BUY. SELL. INVEST.</p>
        </Reveal>
      </section>

      <footer className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b1711_0%,#103d2a_58%,#0b1711_100%)] px-[5%] pt-12 text-white md:px-[7%]">
        <div className="pointer-events-none absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
        <Reveal className="relative mx-auto grid max-w-7xl gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_.8fr_1.2fr_1.1fr]">
          <div>
            <Brand />
            <p className="mt-3 max-w-xs font-serif text-base italic leading-6 text-white/70">Find. Buy. Sell. Invest.<br />A little closer to home.</p>
            <p className="mt-4 text-[9px] font-semibold uppercase tracking-[.16em] text-gold-light/80">Ghazipur | Varanasi | Lucknow</p>
            <SocialLinks className="mt-5" />
          </div>
          <div className="flex flex-col items-start gap-3 text-xs text-white/70">
            <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Find your place</strong>
            <a className="transition hover:translate-x-1 hover:text-white" href="/buy">Buy a home</a>
            <a className="transition hover:translate-x-1 hover:text-white" href="/rent">Find a rental</a>
            <button className="transition hover:translate-x-1 hover:text-white" onClick={() => setFormOpen(true)}>List a property</button>
          </div>
          <div className="flex flex-col items-start gap-3 text-xs text-white/70">
            <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Get to know us</strong>
            <div className="grid w-full grid-cols-2 gap-x-4">
              <div className="flex flex-col items-start gap-3">
                <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/40">Company</span>
                <a className="transition hover:translate-x-1 hover:text-white" href="/about-us">About Us</a>
                <a className="transition hover:translate-x-1 hover:text-white" href="/services">Our Services</a>
                <a className="transition hover:translate-x-1 hover:text-white" href="/contact">Contact Us</a>
              </div>
              <div className="flex flex-col items-start gap-3">
                <span className="text-[8px] font-bold uppercase tracking-[.14em] text-white/40">Policies</span>
                <a className="transition hover:translate-x-1 hover:text-white" href="/privacy-policy">Privacy Policy</a>
                <a className="transition hover:translate-x-1 hover:text-white" href="/terms-and-conditions">Terms &amp; Conditions</a>
                <a className="transition hover:translate-x-1 hover:text-white" href="/property-disclaimer">Property Disclaimer</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 text-xs text-white/70">
            <strong className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-gold-light">Contact our team</strong>
            <a className="inline-flex items-center gap-2 font-display text-base font-semibold text-white hover:text-gold-light" href="tel:+918299312391"><FaPhoneAlt className="text-gold-light" aria-hidden="true" />+91 82993 12391</a>
            <a className="inline-flex items-center gap-2 hover:text-white" href="mailto:hello@reyaloestate.com"><FaEnvelope className="text-gold-light" aria-hidden="true" />hello@reyaloestate.com</a>
            <a className="mt-2 rounded-full border border-gold-light/50 px-4 py-2.5 text-[10px] font-semibold text-gold-light transition hover:bg-gold-light hover:text-deep" href="/contact">Contact the Reyalo team</a>
          </div>
        </Reveal>
        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-3 border-t border-white/10 py-5 text-[9px] text-white/50 sm:flex-row sm:items-center">
          <span>(c) 2026 Reyalo Estate. Made with care, right here.</span>
          <div className="flex gap-5"><a href="/privacy-policy">Privacy</a><a href="/terms-and-conditions">Terms</a><span>Uttar Pradesh, India</span></div>
        </div>
      </footer>

      <AnimatePresence>{selected && (() => {
        const mediaItems = [
          ...(selected.images?.length ? selected.images : [selected.image]).map((url) => ({ type: "image" as const, url })),
          ...(selected.videos || []).map((url) => ({ type: "video" as const, url })),
        ];
        const current = mediaItems[selectedMediaIndex] || mediaItems[0];
        return (
        <ModalShell onClose={() => setSelected(null)} wide>
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-64 overflow-hidden bg-deep md:min-h-[470px]">
              {current.type === "video" ? (
                <video key={current.url} src={current.url} controls playsInline className="h-full w-full object-contain" />
              ) : (
                <img src={current.url} alt={selected.title} className="h-full w-full object-cover" />
              )}
              {mediaItems.length > 1 && (
                <>
                  <button type="button" aria-label="Previous media" className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest shadow-sm transition hover:bg-white" onClick={() => setSelectedMediaIndex((selectedMediaIndex - 1 + mediaItems.length) % mediaItems.length)}><ChevronLeft size={18} /></button>
                  <button type="button" aria-label="Next media" className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest shadow-sm transition hover:bg-white" onClick={() => setSelectedMediaIndex((selectedMediaIndex + 1) % mediaItems.length)}><ChevronRight size={18} /></button>
                  <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-deep/75 px-2.5 py-1 text-[10px] text-white backdrop-blur">{selectedMediaIndex + 1} / {mediaItems.length}</span>
                </>
              )}
            </div>
            <div className="p-6 pt-16 sm:p-9 sm:pt-16">
              <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.12em] text-forest">{selected.tag}</span>
              <p className="mt-5 font-display text-xl font-bold text-forest">{selected.priceLabel}</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">{selected.title}</h2>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><MapPin size={15} className="text-gold" />{selected.location}, {selected.city}</p>
              <p className="mt-6 text-xs leading-6 text-muted">A thoughtfully chosen {selected.type.toLowerCase()} with room to make it your own. Get in touch with our local team to arrange a visit or ask us anything.</p>
              <div className="mt-5 flex flex-wrap gap-4 border-t border-stone-200 pt-4 text-[10px] text-slate-600">
                {selected.beds && <span className="flex items-center gap-1.5"><BedDouble size={15} />{selected.beds} beds</span>}
                {selected.baths && <span className="flex items-center gap-1.5"><Bath size={15} />{selected.baths} baths</span>}
                <span className="flex items-center gap-1.5"><Ruler size={15} />{selected.area}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <a className={`${greenButton} flex-1`} href={COMPANY_CALL_LINK}>Call now <ArrowRight size={15} /></a>
                <a className={`${pillButton} border border-stone-200 px-4 py-3 text-xs text-forest hover:bg-emerald-50 hover:shadow-glow`} href={propertyWhatsappLink({ title: selected.title, ref: selected.ref || (selected.id.startsWith("RE-") ? selected.id : undefined), listingType: selected.listingType || (selected.priceLabel.includes("/ mo") ? "rent" : "sell"), type: selected.type, location: selected.location, city: selected.city, priceLabel: selected.priceLabel, size: selected.area, beds: selected.beds, baths: selected.baths, amenities: selected.amenities, description: selected.description, lang })} target="_blank" rel="noreferrer">WhatsApp</a>
                {/^[a-f0-9]{24}$/i.test(selected.id) && <a className={`${pillButton} border border-stone-200 px-4 py-3 text-xs text-forest hover:bg-emerald-50 hover:shadow-glow`} href={`/property/${selected.id}`}>Full details</a>}
                <button className={`${pillButton} border border-stone-200 px-4 py-3 text-xs text-forest hover:bg-emerald-50 hover:shadow-glow`} onClick={() => { setVisitListing(selected); setVisitSubmitted(false); }}>Schedule a visit</button>
              </div>
            </div>
          </div>
        </ModalShell>
        );
      })()}</AnimatePresence>

      <AnimatePresence>{formOpen && (
        <ModalShell onClose={() => setFormOpen(false)}>
          <div className="p-6 pt-14 sm:p-9 sm:pt-14">
            {submitted ? (
              <div className="py-5">
                <span className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-forest"><Check size={23} /></span>
                <Eyebrow>Thank you</Eyebrow>
                <h2 className="mt-4 font-serif text-4xl text-forest">We’ll take it<br /><em>from here.</em></h2>
                <p className="mt-4 text-xs leading-6 text-muted">Your property has been submitted for review. Our team will contact you after checking the details.</p>
                {submissionReference && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-forest">Reference: {submissionReference}</p>}
                <button className={`${greenButton} mt-6`} onClick={() => setFormOpen(false)}>Back to Reyalo <ArrowRight size={15} /></button>
              </div>
            ) : (
              <>
                <Eyebrow>A simple first step</Eyebrow>
                <h2 className="mt-4 font-serif text-4xl leading-tight text-forest">Tell us about<br /><em>your property.</em></h2>
                <p className="mb-5 mt-3 text-xs leading-5 text-muted">No account, no lengthy forms. A few details and our team will be in touch.</p>
                <form className="space-y-3" onSubmit={submitOwnerListing}>
                  <Field label="What would you like to do?"><select className={inputStyle} name="listingType" required defaultValue=""><option value="" disabled>Select one</option><option value="sell">Sell my property</option><option value="rent">Rent my property</option></select></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Property type"><select className={inputStyle} name="propertyType" required defaultValue=""><option value="" disabled>Choose type</option><option value="House / Villa">House / Villa</option><option value="Flat / Apartment">Flat / Apartment</option><option value="Plot / Land">Plot / Land</option><option value="Commercial space">Commercial space</option></select></Field>
                    <Field label="City"><select className={inputStyle} name="city" required defaultValue=""><option value="" disabled>Choose city</option>{cities.slice(1).map((name) => <option key={name} value={name}>{name}</option>)}</select></Field>
                  </div>
                  <Field label="Area or locality"><input className={inputStyle} name="locality" required placeholder="e.g. Assi, Varanasi" /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Expected price (₹)"><input className={inputStyle} name="expectedPrice" required type="number" min="1" placeholder="e.g. 8500000" /></Field>
                    <Field label="Property size"><input className={inputStyle} name="size" required placeholder="e.g. 1,500 sq ft" /></Field>
                  </div>
                  <Field label="Photos & videos (optional)">
                    <MediaPicker
                      photos={ownerPhotos}
                      videos={ownerVideos}
                      onPhotosChange={setOwnerPhotos}
                      onVideosChange={setOwnerVideos}
                    />
                  </Field>
                  <Field label="Your name"><input className={inputStyle} name="ownerName" required placeholder="Name" /></Field>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Mobile number"><input className={inputStyle} name="ownerPhone" required type="tel" pattern="[0-9+() -]{10,}" placeholder="+91 98765 43210" /></Field>
                    <Field label="Email address"><input className={inputStyle} name="ownerEmail" required type="email" placeholder="you@example.com" /></Field>
                  </div>
                  {formError && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{formError}</p>}
                  <button className={`${greenButton} w-full disabled:cursor-wait disabled:opacity-60`} disabled={formBusy} type="submit">{formBusy ? "Sending…" : "Continue"} <ArrowRight size={15} /></button>
                  <small className="block text-center text-[8px] text-muted">By continuing, you agree to be contacted by our Reyalo team.</small>
                </form>
              </>
            )}
          </div>
        </ModalShell>
      )}</AnimatePresence>

      <AnimatePresence>{visitListing && (
        <ModalShell onClose={() => setVisitListing(null)}>
          <div className="p-6 pt-14 sm:p-9 sm:pt-14">
            {visitSubmitted ? (
              <div className="py-5">
                <span className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-forest"><Check size={23} /></span>
                <Eyebrow>Request noted</Eyebrow>
                <h2 className="mt-4 font-serif text-4xl leading-tight text-forest">Let’s find a<br /><em>time that works.</em></h2>
                <p className="mt-4 text-xs leading-6 text-muted">Our local team will confirm the preferred time with you.</p>
                {visitReference && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-forest">Request reference: {visitReference}</p>}
                <button className={`${greenButton} mt-6`} onClick={() => setVisitListing(null)}>Done <ArrowRight size={15} /></button>
              </div>
            ) : (
              <>
                <Eyebrow>Come see it for yourself</Eyebrow>
                <h2 className="mt-4 font-serif text-4xl text-forest">Plan a visit.</h2>
                <p className="mb-5 mt-2 text-xs text-muted">{visitListing.title} · {visitListing.location}, {visitListing.city}</p>
                <form className="space-y-3" onSubmit={submitVisitRequest}>
                  <Field label="Your name"><input className={inputStyle} name="name" required placeholder="Name" /></Field>
                  <Field label="Mobile number"><input className={inputStyle} name="phone" required type="tel" pattern="[0-9+() -]{10,}" placeholder="+91 98765 43210" /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Preferred date"><input className={inputStyle} name="preferredDate" required type="date" min={new Date().toISOString().slice(0, 10)} /></Field>
                    <Field label="Preferred time"><select className={inputStyle} name="preferredTime" required defaultValue=""><option value="" disabled>Choose time</option><option value="Morning">Morning</option><option value="Afternoon">Afternoon</option><option value="Evening">Evening</option></select></Field>
                  </div>
                  {visitError && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{visitError}</p>}
                  <button className={`${greenButton} w-full disabled:cursor-wait disabled:opacity-60`} disabled={visitBusy} type="submit">{visitBusy ? "Sending…" : "Request a visit"} <ArrowRight size={15} /></button>
                  <small className="block text-center text-[8px] text-muted">Our local team will confirm availability with you.</small>
                </form>
              </>
            )}
          </div>
        </ModalShell>
      )}</AnimatePresence>
      <MobileTabBar onSell={() => setFormOpen(true)} storyHref="#about" />
      <FloatingContact />
    </main>
  );
}

const inputStyle =
  "h-11 w-full rounded-xl border border-stone-200 bg-white px-3 text-xs text-ink outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-[9px] font-semibold text-slate-600">
      <span>{label}</span>
      {children}
    </label>
  );
}

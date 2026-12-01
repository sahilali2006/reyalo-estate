"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, container, fadeUp } from "@/components/motion";
import { ArrowLeft, ArrowRight, Bath, BedDouble, Check, ChevronLeft, ChevronRight, Film, LoaderCircle, MapPin, Phone, Play, Ruler, Share2, ShieldCheck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { FloatingContact } from "@/components/FloatingContact";
import { useLanguage } from "@/components/LanguageProvider";
import { COMPANY_CALL_LINK, COMPANY_PHONE_LABEL, propertyWhatsappLink } from "@/lib/contact";
import { demoProperties, type PropertyRecord } from "@/lib/demo-properties";
import { formatPrice } from "@/lib/format-price";

const FALLBACK_IMAGE = "/images/house-corner.webp";
type LoadState = "loading" | "ready" | "missing";

function SimilarCard({ item }: { item: PropertyRecord }) {
  const rent = item.listingType === "rent";
  return (
    <Link href={`/property/${item._id}`} className="group overflow-hidden rounded-3xl border border-stone-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="h-40 overflow-hidden bg-emerald-50"><img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={item.images?.[0]?.url || FALLBACK_IMAGE} alt={item.title} loading="lazy" /></div>
      <div className="p-4">
        <p className="font-display text-base font-bold text-forest">{formatPrice(item.expectedPrice, rent)}</p>
        <h3 className="mt-1 font-serif text-lg font-semibold leading-tight text-ink">{item.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[10px] text-muted"><MapPin className="text-gold" size={13} />{item.locality}, {item.city}</p>
      </div>
    </Link>
  );
}

export function PropertyDetails({ id }: { id: string }) {
  const { lang } = useLanguage();
  const [property, setProperty] = useState<PropertyRecord | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [similar, setSimilar] = useState<PropertyRecord[]>([]);
  const [active, setActive] = useState(0);
  const [pageUrl, setPageUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [visitBusy, setVisitBusy] = useState(false);
  const [visitError, setVisitError] = useState("");
  const [visitRef, setVisitRef] = useState("");

  useEffect(() => { setPageUrl(window.location.href); }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    setState("loading"); setActive(0); setVisitRef(""); setVisitError("");
    async function load() {
      const demo = demoProperties.find((item) => item._id === id);
      if (demo) { setProperty(demo); setState("ready"); return; }
      try {
        const response = await fetch(`/api/properties/${encodeURIComponent(id)}`, { signal: controller.signal, cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !result.success) { setState("missing"); return; }
        setProperty(result.data as PropertyRecord);
        setState("ready");
      } catch {
        if (!controller.signal.aborted) setState("missing");
      }
    }
    load();
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!property) return;
    document.title = `${property.title} | Reyalo Estate`;
    const controller = new AbortController();
    const fallback = demoProperties.filter((item) => item._id !== property._id && item.listingType === property.listingType);
    if (property._id.startsWith("demo-")) { setSimilar(fallback.slice(0, 3)); return; }
    fetch(`/api/properties?purpose=${property.listingType}&city=${encodeURIComponent(property.city)}&limit=6`, { signal: controller.signal, cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        const items: PropertyRecord[] = Array.isArray(result?.data?.items) ? result.data.items : [];
        setSimilar(items.filter((item) => String(item._id) !== String(property._id)).slice(0, 3));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [property]);

  const media = useMemo(() => {
    const photoItems = (property?.images || []).map((image) => ({ type: "image" as const, url: image.url }));
    const videoItems = (property?.videos || []).map((video) => ({ type: "video" as const, url: video.url }));
    const combined = [...photoItems, ...videoItems];
    return combined.length ? combined : [{ type: "image" as const, url: FALLBACK_IMAGE }];
  }, [property]);
  const currentMedia = media[active] || media[0];
  const rent = property?.listingType === "rent";
  const priceLabel = property ? formatPrice(property.expectedPrice, rent) : "";
  const backHref = rent ? "/rent" : "/buy";
  const isDemo = property?._id.startsWith("demo-") ?? false;
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const contactInfo = property && {
    title: property.title, ref: property.referenceCode, listingType: property.listingType, type: property.propertyType,
    location: property.locality, city: property.city, priceLabel, size: property.size, beds: property.bedrooms, baths: property.bathrooms,
    amenities: property.amenities, description: property.description, lang,
  };

  async function copyLink() {
    try { await navigator.clipboard.writeText(pageUrl); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  }

  async function submitVisit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!property) return;
    setVisitError(""); setVisitBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/visits", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: property._id, name: form.get("name"), phone: form.get("phone"), preferredDate: form.get("preferredDate"), preferredTime: form.get("preferredTime") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "Could not request this visit.");
      setVisitRef(result.data.referenceCode);
    } catch (error) {
      setVisitError(error instanceof Error ? error.message : "Could not request this visit.");
    } finally { setVisitBusy(false); }
  }

  const inputCls = "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-ink outline-none transition focus:border-emerald-500";
  const facts = property ? [
    { label: "Property type", value: property.propertyType },
    { label: "Size", value: property.size, Icon: Ruler },
    property.bedrooms ? { label: "Bedrooms", value: String(property.bedrooms), Icon: BedDouble } : null,
    property.bathrooms ? { label: "Bathrooms", value: String(property.bathrooms), Icon: Bath } : null,
    { label: "City", value: property.city },
    { label: "Locality", value: property.locality },
    { label: "Listing", value: rent ? "For rent" : "For sale" },
    property.referenceCode ? { label: "Property ID", value: property.referenceCode } : null,
  ].filter(Boolean) as { label: string; value: string; Icon?: typeof Ruler }[] : [];

  return (
    <main className="min-h-screen bg-paper font-body text-ink">
      <SiteHeader />
      <div className="mx-auto w-[92%] max-w-6xl py-6 md:py-10">
        <Link href={backHref} className="inline-flex items-center gap-2 text-xs font-semibold text-forest transition hover:text-emerald-700"><ArrowLeft size={15} /> Back to {rent ? "rentals" : "properties for sale"}</Link>

        {state === "loading" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="h-72 animate-pulse motion-reduce:animate-none rounded-3xl bg-emerald-50 md:h-[430px]" />
            <div className="h-72 animate-pulse motion-reduce:animate-none rounded-3xl bg-stone-100" />
          </div>
        )}

        {state === "missing" && (
          <div className="mt-8 rounded-3xl bg-emerald-50 px-5 py-16 text-center">
            <h1 className="font-serif text-3xl text-forest">This property is no longer available.</h1>
            <p className="mt-2 text-xs text-muted">It may have been sold, rented or removed. Browse other places below.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link className="rounded-full bg-forest px-5 py-3 text-xs font-semibold text-white shadow-glow" href="/buy">Buy</Link>
              <Link className="rounded-full border border-forest/20 px-5 py-3 text-xs font-semibold text-forest" href="/rent">Rent</Link>
            </div>
          </div>
        )}

        {state === "ready" && property && contactInfo && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              <div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-emerald-50 shadow-card">
                  {currentMedia.type === "video" ? (
                    <video
                      key={currentMedia.url}
                      src={currentMedia.url}
                      controls
                      playsInline
                      className="h-full w-full bg-black object-contain"
                    />
                  ) : (
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.img
                        key={currentMedia.url}
                        className="absolute inset-0 h-full w-full object-cover"
                        initial={{ opacity: 0, scale: 1.07 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        src={currentMedia.url}
                        alt={`${property.title} - photo ${active + 1}`}
                      />
                    </AnimatePresence>
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.1em] text-forest shadow-sm">{property.featured ? "Featured" : rent ? "For rent" : "For sale"}</span>
                  {media.length > 1 && (
                    <>
                      <button type="button" aria-label="Previous media" className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest shadow-sm transition hover:bg-white" onClick={() => setActive((active - 1 + media.length) % media.length)}><ChevronLeft size={20} /></button>
                      <button type="button" aria-label="Next media" className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-forest shadow-sm transition hover:bg-white" onClick={() => setActive((active + 1) % media.length)}><ChevronRight size={20} /></button>
                      <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-deep/70 px-3 py-1 text-[10px] text-white backdrop-blur">{active + 1} / {media.length}</span>
                    </>
                  )}
                </div>
                {media.length > 1 && (
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {media.map((item, index) => (
                      <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }} key={`${item.url}-${index}`} type="button" aria-label={`Show ${item.type} ${index + 1}`} onClick={() => setActive(index)} className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${index === active ? "border-emerald-500" : "border-transparent opacity-70 hover:opacity-100"}`}>
                        {item.type === "video" ? (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-deep text-white">
                            <Play size={16} className="fill-current" />
                            <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider"><Film size={10} /> Video</span>
                          </div>
                        ) : (
                          <img className="h-full w-full object-cover" src={item.url} alt="" loading="lazy" />
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              <motion.section initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: 0.05, ease: [0.22, 1, 0.36, 1] }} className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card sm:p-8">
                <p className="font-display text-2xl font-bold text-forest">{priceLabel}</p>
                <h1 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">{property.title}</h1>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><MapPin className="text-gold" size={15} />{property.locality}, {property.city}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <a className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2.5 text-[11px] font-semibold text-forest transition hover:bg-emerald-50" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${property.title} - ${priceLabel}, ${property.locality}, ${property.city}\n${pageUrl}`)}`}><Share2 size={14} /> Share on WhatsApp</a>
                  <button type="button" className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2.5 text-[11px] font-semibold text-forest transition hover:bg-emerald-50" onClick={copyLink}>{copied ? <><Check size={14} /> Link copied</> : "Copy link"}</button>
                </div>
              </motion.section>

              <motion.section initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card sm:p-8">
                <h2 className="font-serif text-2xl font-semibold text-forest">Property details</h2>
                <motion.dl variants={container(0.06)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {facts.map(({ label, value, Icon }) => (
                    <motion.div variants={fadeUp} key={label} className="rounded-2xl bg-emerald-50/60 p-3.5">
                      <dt className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-emerald-700">{Icon && <Icon size={12} />}{label}</dt>
                      <dd className="mt-1 text-xs font-semibold text-ink">{value}</dd>
                    </motion.div>
                  ))}
                </motion.dl>
                {property.description && (<><h3 className="mt-7 font-serif text-xl font-semibold text-forest">About this property</h3><p className="mt-2 whitespace-pre-line text-xs leading-7 text-muted">{property.description}</p></>)}
                {!!property.amenities?.length && (
                  <>
                    <h3 className="mt-7 font-serif text-xl font-semibold text-forest">Amenities</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">{property.amenities.map((item) => <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] text-forest"><Check size={12} />{item}</li>)}</ul>
                  </>
                )}
              </motion.section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-28">
              <motion.section initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card">
                <p className="font-display text-xl font-bold text-forest">{priceLabel}</p>
                <p className="mt-1 text-[10px] text-muted">Talk to the Reyalo team about this property.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <a className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-3 text-xs font-semibold text-white shadow-glow transition hover:bg-emerald-800" href={COMPANY_CALL_LINK}><Phone size={15} /> Call {COMPANY_PHONE_LABEL}</a>
                  <a className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-semibold text-white transition hover:brightness-105" href={propertyWhatsappLink(contactInfo)} target="_blank" rel="noreferrer"><FaWhatsapp size={18} /> WhatsApp enquiry</a>
                </div>
                <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-muted"><ShieldCheck className="mt-0.5 shrink-0 text-emerald-600" size={14} />Owner details are kept private. Our team handles every enquiry and visit.</p>
              </motion.section>

              <motion.section initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }} className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card">
                <h2 className="font-serif text-xl font-semibold text-forest">Schedule a site visit</h2>
                {visitRef ? (
                  <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18 }} className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center"><Check className="mx-auto text-emerald-700" size={22} /><p className="mt-2 text-xs font-semibold text-forest">Visit requested</p><p className="mt-1 text-[10px] text-muted">Reference {visitRef}. Our team will call you to confirm.</p></motion.div>
                ) : isDemo ? (
                  <p className="mt-3 text-[11px] leading-5 text-muted">This is a sample property. Please use the call or WhatsApp buttons above to arrange a visit.</p>
                ) : (
                  <form className="mt-4 space-y-3" onSubmit={submitVisit}>
                    <input className={inputCls} name="name" required minLength={2} maxLength={100} placeholder="Your name" autoComplete="name" />
                    <input className={inputCls} name="phone" required type="tel" inputMode="tel" pattern="[0-9+\s\-\(\)]{10,25}" placeholder="Your mobile number" autoComplete="tel" />
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputCls} name="preferredDate" required type="date" min={today} />
                      <select className={inputCls} name="preferredTime" required defaultValue="Morning"><option value="Morning">Morning</option><option value="Afternoon">Afternoon</option><option value="Evening">Evening</option></select>
                    </div>
                    {visitError && <p className="text-[10px] text-red-600" role="alert">{visitError}</p>}
                    <button disabled={visitBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/20 px-4 py-3 text-xs font-semibold text-forest transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60" type="submit">{visitBusy ? <><LoaderCircle className="animate-spin" size={15} /> Sending</> : <>Request a visit <ArrowRight size={15} /></>}</button>
                  </form>
                )}
              </motion.section>
            </aside>
          </div>
        )}

        {state === "ready" && similar.length > 0 && (
          <section className="mt-12">
            <h2 className="font-serif text-3xl font-semibold text-forest">Similar properties</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((item, index) => <Reveal key={String(item._id)} delay={index * 0.1}><SimilarCard item={item} /></Reveal>)}</div>
          </section>
        )}
      </div>
      <SiteFooter />
      <FloatingContact />
    </main>
  );
}

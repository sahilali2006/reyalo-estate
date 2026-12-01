"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { useSiteContent } from "@/components/SiteContentProvider";

const DISMISS_KEY = "reyalo-lead-popup-dismissed";

export function LeadPopup() {
  const siteContent = useSiteContent();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Ghazipur");
  const [purpose, setPurpose] = useState("Buy Property");
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState("");

  const isInternalPage = pathname?.startsWith("/admin") || pathname?.startsWith("/employee");

  useEffect(() => {
    if (isInternalPage) return;
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [isInternalPage]);

  function dismiss() {
    setOpen(false);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) {
      setError("Please accept consent so our team can contact you.");
      return;
    }
    setError("");
    setBusy(true);

    const summaryParts = [
      `[Quick Enquiry] ${purpose}`,
      `City: ${city}`,
      budget ? `Budget: ${budget}` : "",
      details.trim() ? `Details: ${details.trim()}` : "",
    ].filter(Boolean);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: summaryParts.join(" | "),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error?.message || "Please enter a valid name and mobile number.");
      }
      setRefCode(result.data?.referenceCode || "Submitted");
      try {
        window.sessionStorage.setItem(DISMISS_KEY, "1");
      } catch {
        // ignore storage errors
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit your details.");
    } finally {
      setBusy(false);
    }
  }

  if (isInternalPage) return null;

  const inputCls =
    "h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-xs text-ink outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep/75 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={dismiss}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-popup-title"
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200/80 bg-white p-6 shadow-card sm:p-8"
            initial={{ opacity: 0, y: 36, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close popup"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-stone-100 text-slate-600 transition hover:bg-stone-200"
            >
              <X size={16} />
            </button>

            {refCode ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-forest">
                  <Check size={26} />
                </span>
                <h2 className="mt-5 font-serif text-3xl font-semibold text-forest">
                  Thank you!
                </h2>
                <p className="mt-2 text-xs leading-6 text-muted">
                  Your requirement has been shared with our local Reyalo Estate team. We will contact you shortly.
                </p>
                <p className="mt-4 inline-block rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-forest">
                  Reference: {refCode}
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={dismiss}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white shadow-glow transition hover:bg-emerald-800"
                  >
                    Continue exploring <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <img
                    src={siteContent.logoUrl || "/logo.webp"}
                    alt={siteContent.brandName}
                    className="mx-auto h-11 w-11 rounded-2xl bg-forest object-contain p-1.5 shadow-sm"
                  />
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-forest">
                    <Sparkles size={12} className="text-gold" />
                    Free Local Property Assistance
                  </span>
                  <h2
                    id="lead-popup-title"
                    className="mt-3 font-serif text-3xl font-semibold leading-tight text-ink sm:text-[32px]"
                  >
                    Find Your Property Solution
                  </h2>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-forest">
                    Buy · Sell · Rent · Invest
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-[11px] leading-5 text-muted">
                    Share your requirements, and our team will connect you with verified local advisors.
                  </p>
                </div>

                <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      className={inputCls}
                      name="name"
                      required
                      minLength={2}
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name *"
                      aria-label="Your full name"
                    />
                    <input
                      className={inputCls}
                      name="phone"
                      required
                      type="tel"
                      inputMode="tel"
                      pattern="[0-9+\s\-\(\)]{10,25}"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Mobile number * (+91 ...)"
                      aria-label="Mobile number"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <select
                      className={inputCls}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      aria-label="City"
                    >
                      <option value="Ghazipur">Ghazipur</option>
                      <option value="Varanasi">Varanasi</option>
                      <option value="Lucknow">Lucknow</option>
                    </select>
                    <select
                      className={inputCls}
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      aria-label="Property need"
                    >
                      <option value="Buy Property">Buy Property</option>
                      <option value="Rent Property">Rent Property</option>
                      <option value="Sell Property">Sell Property</option>
                      <option value="Residential Plot">Residential Plot</option>
                      <option value="Commercial Space">Commercial Space</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-ink">
                      Budget Range
                    </label>
                    <select
                      className={inputCls}
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      aria-label="Budget range"
                    >
                      <option value="">Select Range (Optional)</option>
                      <option value="Under ₹25 Lakh">Under ₹25 Lakh</option>
                      <option value="₹25 Lakh – ₹50 Lakh">₹25 Lakh – ₹50 Lakh</option>
                      <option value="₹50 Lakh – ₹1 Cr">₹50 Lakh – ₹1 Cr</option>
                      <option value="Above ₹1 Cr">Above ₹1 Cr</option>
                      <option value="Rent: Under ₹15,000/mo">Rent: Under ₹15,000 / mo</option>
                      <option value="Rent: ₹15,000 – ₹35,000/mo">Rent: ₹15,000 – ₹35,000 / mo</option>
                      <option value="Rent: Above ₹35,000/mo">Rent: Above ₹35,000 / mo</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-ink">
                      Additional Details (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="e.g. Preferred locality, plot size, or specific requirements..."
                      className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-ink outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-3 text-[11px] leading-5 text-muted">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-forest"
                    />
                    <span>
                      Main sahmat hoon ki meri details Reyalo Estate team ke saath share ki jayein taaki woh mujhse contact kar sakein.
                    </span>
                  </label>

                  {error && (
                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest text-xs font-semibold text-white shadow-glow transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
                  >
                    {busy ? "Sending…" : "Get Free Consultation"}
                    <ArrowRight size={15} />
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Lock size={11} className="text-forest" /> 100% Free Consultation
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={11} className="text-forest" /> Verified Local Advisors
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check size={11} className="text-forest" /> No Spam Calls
                  </span>
                </div>
              </>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

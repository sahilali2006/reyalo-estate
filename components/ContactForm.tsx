"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

const topics = ["Buying a property", "Renting a property", "Selling or listing a property", "Something else"];
const label = "mb-2 block text-[11px] font-medium uppercase tracking-[.16em] text-ink/80";
const field = "w-full rounded-sm border border-gold/35 bg-white/60 px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-ink/45 focus:border-forest focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,185,129,.14)]";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("website")) { setReference("RE-OK"); return; } // honeypot for bots
    setError(""); setBusy(true);
    const topic = String(form.get("topic") || "");
    const text = String(form.get("message") || "").trim();
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          email: String(form.get("email") || ""),
          message: `Interested in: ${topic}${text ? `\n\n${text}` : ""}`,
          source: "contact",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "We could not send your enquiry. Please try again.");
      setReference(result.data.referenceCode);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not send your enquiry. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {reference ? (
        <motion.div key="done" className="rounded-sm border border-gold/35 bg-white/60 p-8 text-center sm:p-12" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} role="status">
          <motion.span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-forest text-white" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }}><Check size={26} /></motion.span>
          <h2 className="mt-5 font-serif text-3xl font-semibold text-forest">Thank you, we have your message.</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-ink/70">A member of the Reyalo team will call or email you shortly.</p>
          {reference !== "RE-OK" && <p className="mt-4 font-mono text-[11px] uppercase tracking-[.18em] text-[#8f6420]">Reference {reference}</p>}
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} className="space-y-5" exit={{ opacity: 0, y: -10 }} noValidate={false}>
          <div><label className={label} htmlFor="c-name">Full name</label><input className={field} id="c-name" name="name" required minLength={2} maxLength={100} placeholder="Your name" autoComplete="name" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className={label} htmlFor="c-phone">Mobile number</label><input className={field} id="c-phone" name="phone" type="tel" inputMode="tel" required pattern="[0-9+\s\-\(\)]{10,25}" placeholder="+91 98XXX XXXXX" autoComplete="tel" /></div>
            <div><label className={label} htmlFor="c-email">Email <span className="normal-case tracking-normal text-ink/45">(optional)</span></label><input className={field} id="c-email" name="email" type="email" maxLength={160} placeholder="you@email.com" autoComplete="email" /></div>
          </div>
          <div>
            <label className={label} htmlFor="c-topic">I am interested in</label>
            <select className={field} id="c-topic" name="topic" defaultValue={topics[0]}>{topics.map((topic) => <option key={topic}>{topic}</option>)}</select>
          </div>
          <div><label className={label} htmlFor="c-message">Message</label><textarea className={`${field} min-h-36 resize-y`} id="c-message" name="message" maxLength={1800} placeholder="Tell us the city, budget or property you have in mind..." /></div>
          <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {error && <p className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700" role="alert">{error}</p>}
          <motion.button disabled={busy} type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-deep px-6 py-4 text-sm font-semibold text-white transition hover:bg-forest disabled:cursor-wait disabled:opacity-70" whileTap={{ scale: 0.985 }}>
            {busy ? <><LoaderCircle className="animate-spin" size={17} /> Sending...</> : <>Send Enquiry <ArrowRight size={17} /></>}
          </motion.button>
          <p className="text-[11px] leading-5 text-ink/55">Your details are only used to reply to your enquiry. No account or registration needed.</p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Phone, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const defaultPhone = "+918299312391";
const defaultWhatsapp = "918299312391";

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(defaultPhone);
  const [whatsapp, setWhatsapp] = useState(defaultWhatsapp);
  const wrapRef = useRef<HTMLDivElement>(null);
  const phoneLabel = phone.replace(/^\+?(\d{2})(\d{5})(\d{5})$/, "+$1 $2 $3");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    fetch("/api/content", { signal: controller.signal, cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        const content = result?.data;
        const callNumber = String(content?.contactPhone || "").replace(/[^\d+]/g, "");
        const whatsappNumber = String(content?.whatsappPhone || "").replace(/\D/g, "");
        if (callNumber.length >= 10) setPhone(callNumber);
        if (whatsappNumber.length >= 10) setWhatsapp(whatsappNumber);
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timeout));
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const item = "group relative grid h-12 w-12 place-items-center rounded-full shadow-[0_10px_28px_-10px_rgba(11,23,17,.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400";
  const tip = "pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-deep px-3 py-1.5 text-[10px] font-semibold text-white opacity-0 shadow-card transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:block";
  const pop = (delay: number, exitDelay: number) => ({
    initial: { opacity: 0, y: 28, scale: 0.3 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 420, damping: 22, delay } },
    exit: { opacity: 0, y: 18, scale: 0.4, transition: { duration: 0.16, delay: exitDelay } },
  });

  return (
    <motion.div
      ref={wrapRef}
      className="fixed bottom-24 right-4 z-40 flex flex-col items-center gap-3 sm:right-6 md:bottom-7 md:right-7"
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18, delay: 1.1 }}
    >
      <AnimatePresence>
        {open && (
          <motion.a
            key="whatsapp"
            className={`${item} bg-[#25D366] text-white`}
            {...pop(0.07, 0)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.9 }}
            href={`https://wa.me/${whatsapp}?text=Hi%2C%20I%27d%20like%20to%20know%20about%20Reyalo%20Estate%20properties`}
            target="_blank"
            rel="noreferrer"
            aria-label="Message Reyalo Estate on WhatsApp"
            onClick={() => setOpen(false)}
          >
            <FaWhatsapp size={26} />
            <span className={tip}>WhatsApp</span>
          </motion.a>
        )}
        {open && (
          <motion.a
            key="call"
            className={`${item} border border-white/70 bg-white text-forest`}
            {...pop(0, 0.05)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.9 }}
            href={`tel:${phone}`}
            aria-label={`Call Reyalo Estate on ${phoneLabel}`}
            onClick={() => setOpen(false)}
          >
            <Phone size={20} />
            <span className={tip}>Call {phoneLabel}</span>
          </motion.a>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        className="group relative grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-forest text-white shadow-[0_12px_35px_-8px_rgba(16,185,129,.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2"
        aria-label={open ? "Close contact options" : "Contact Reyalo Estate"}
        aria-expanded={open}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen((value) => !value)}
      >
        {!open && <span className="absolute inset-0 -z-10 animate-ping motion-reduce:animate-none rounded-full bg-emerald-400/35 [animation-duration:2.6s]" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "close" : "chat"} className="grid place-items-center" initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.5 }} transition={{ duration: 0.16 }}>
            {open ? <X size={24} /> : <MessageCircle size={24} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}

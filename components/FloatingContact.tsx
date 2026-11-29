"use client";

import { useEffect, useState } from "react";
import { Phone, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const defaultPhone = "+919876543210";
const defaultWhatsapp = "919876543210";

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(defaultPhone);
  const [whatsapp, setWhatsapp] = useState(defaultWhatsapp);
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
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      <div className={`flex origin-bottom-right flex-col gap-2 rounded-2xl border border-white/60 bg-white/95 p-2 shadow-[0_16px_55px_-18px_rgba(16,185,129,.55)] backdrop-blur transition duration-300 ${open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0"}`} aria-hidden={!open}>
        <a className="flex min-w-44 items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold text-forest transition hover:bg-emerald-50" href={`tel:${phone}`} tabIndex={open ? 0 : -1}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 text-forest"><Phone size={16} /></span>
          <span>Call Reyalo<small className="mt-0.5 block text-[9px] font-normal text-muted">{phoneLabel}</small></span>
        </a>
        <a className="flex min-w-44 items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold text-forest transition hover:bg-emerald-50" href={`https://wa.me/${whatsapp}?text=Hi%2C%20I%27d%20like%20to%20know%20about%20Reyalo%20Estate%20properties`} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dcfce7] text-[#128c4a]"><FaWhatsapp size={20} /></span>
          <span>WhatsApp us<small className="mt-0.5 block text-[9px] font-normal text-muted">Usually replies quickly</small></span>
        </a>
      </div>
      <button className="group grid h-14 w-14 animate-float-soft motion-reduce:animate-none place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-forest text-white shadow-[0_12px_35px_-8px_rgba(16,185,129,.75)] transition duration-300 hover:scale-105 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close contact options" : "Open call and WhatsApp options"} aria-expanded={open}>
        {open ? <X size={22} /> : <span className="relative"><Phone className="transition duration-300 group-hover:rotate-[-12deg]" size={22} /><span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-ping motion-reduce:animate-none rounded-full bg-gold-light opacity-70" /></span>}
      </button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Building2, Home, KeyRound, Tag } from "lucide-react";

type Props = { onSell?: () => void; storyHref?: string };

export function MobileTabBar({ onSell, storyHref = "/about-us" }: Props) {
  const pathname = usePathname();
  const items = [
    { label: "Home", href: "/", Icon: Home },
    { label: "Buy", href: "/buy", Icon: Building2 },
    { label: "Rent", href: "/rent", Icon: KeyRound },
    { label: "Sell", href: "/#sell", Icon: Tag, onClick: onSell },
    { label: "Our story", href: storyHref, Icon: BookOpen },
  ];
  const base = "relative flex h-full w-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light";

  return (
    <motion.nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-light/20 bg-deep/95 pb-[env(safe-area-inset-bottom)] text-white shadow-[0_-12px_30px_-18px_rgba(0,0,0,.9)] backdrop-blur md:hidden"
      initial={{ y: 90 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 26, delay: 0.3 }}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map(({ label, href, Icon, onClick }) => {
          const active = pathname === href;
          const cls = `${base} ${active ? "text-gold-light" : "text-white/70"}`;
          const inner = (
            <>
              {active && <motion.span layoutId="tab-indicator" className="absolute inset-x-0 top-0 mx-auto h-[3px] w-9 rounded-b-full bg-gold-light shadow-[0_0_14px_rgba(218,190,111,.9)]" transition={{ type: "spring", stiffness: 500, damping: 34 }} />}
              <motion.span className="grid place-items-center" animate={{ y: active ? -2 : 0, scale: active ? 1.12 : 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" />
              </motion.span>
              <span>{label}</span>
            </>
          );
          return (
            <li key={label}>
              <motion.div className="h-full" whileTap={{ scale: 0.88 }}>
                {onClick ? (
                  <button type="button" className={cls} onClick={onClick}>{inner}</button>
                ) : (
                  <Link className={cls} href={href} aria-current={active ? "page" : undefined}>{inner}</Link>
                )}
              </motion.div>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}

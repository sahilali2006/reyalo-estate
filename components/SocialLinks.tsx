"use client";

import { motion } from "framer-motion";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { SOCIAL_LINKS } from "@/lib/social";

const items = [
  { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: FaInstagram },
  { label: "Facebook", href: SOCIAL_LINKS.facebook, Icon: FaFacebookF },
  { label: "X (Twitter)", href: SOCIAL_LINKS.x, Icon: FaXTwitter },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: FaLinkedinIn },
];

export function SocialLinks({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const look = tone === "dark"
    ? "border-white/20 text-white/80 hover:border-gold-light hover:bg-gold-light hover:text-deep"
    : "border-forest/20 text-forest hover:border-forest hover:bg-forest hover:text-white";
  return (
    <ul className={`flex items-center gap-2.5 ${className}`} aria-label="Reyalo Estate on social media">
      {items.map(({ label, href, Icon }) => (
        <li key={label}>
          <motion.a
            className={`grid h-10 w-10 place-items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${look}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Reyalo Estate on ${label}`}
            whileHover={{ y: -4, scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
          >
            <Icon size={16} aria-hidden="true" />
          </motion.a>
        </li>
      ))}
    </ul>
  );
}

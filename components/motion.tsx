"use client";

import { useRef, type ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring, useTransform, type Variants } from "framer-motion";

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const viewportOnce = { once: true, margin: "-70px" } as const;

export const container = (stagger = 0.1, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut } },
};

/** Respects the visitor's "reduce motion" system setting everywhere. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Thin gold progress line at the very top that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  return <motion.div aria-hidden="true" style={{ scaleX }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-emerald-400 via-gold-light to-gold" />;
}

/** Fades and slides content in when it scrolls into view. */
export function Reveal({ children, className, delay = 0, x = 0, y = 28, scale = 1, id }: { children: ReactNode; className?: string; delay?: number; x?: number; y?: number; scale?: number; id?: string }) {
  return (
    <motion.div id={id} className={className} initial={{ opacity: 0, x, y, scale }} whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }} viewport={viewportOnce} transition={{ duration: 0.75, delay, ease: easeOut }}>
      {children}
    </motion.div>
  );
}

const tags = { div: motion.div, section: motion.section, ul: motion.ul } as const;

/** Parent that reveals its StaggerItem children one after another. `immediate` plays on page load instead of on scroll. */
export function Stagger({ children, className, as = "div", stagger = 0.1, delay = 0, immediate = false }: { children: ReactNode; className?: string; as?: keyof typeof tags; stagger?: number; delay?: number; immediate?: boolean }) {
  const Tag = tags[as];
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: viewportOnce };
  return <Tag className={className} variants={container(stagger, delay)} initial="hidden" {...trigger}>{children}</Tag>;
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={fadeUp}>{children}</motion.div>;
}

/** Banner background with a slow zoom-in on load and a gentle parallax while scrolling. */
export function ParallaxBackground({ image }: { image: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
      <motion.div className="absolute inset-[-6%] bg-cover bg-center" style={{ y, backgroundImage: `url(${image})` }} initial={{ scale: 1.14 }} animate={{ scale: 1.04 }} transition={{ duration: 2.2, ease: easeOut }} />
    </div>
  );
}

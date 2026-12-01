import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionProvider, ScrollProgress } from "@/components/motion";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Reyalo Estate | Find a place that feels like yours",
  description: "Thoughtfully selected homes, land and commercial spaces across Ghazipur, Varanasi and Lucknow.",
  icons: { icon: "/logo-icon.webp" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><LanguageProvider><MotionProvider><ScrollProgress />{children}</MotionProvider></LanguageProvider></body></html>;
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Reyalo Estate | Find a place that feels like yours",
  description: "Thoughtfully selected homes, land and commercial spaces across Ghazipur, Varanasi and Lucknow.",
  icons: { icon: "/logo-icon.webp" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

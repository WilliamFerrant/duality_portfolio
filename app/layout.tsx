import type { Metadata, Viewport } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "DUALITY — William Ferrant",
  description: "Two sides. One vision. Independent fullstack developer.",
  openGraph: {
    title: "DUALITY — William Ferrant",
    description: "Two sides. One vision.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f0eee8",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

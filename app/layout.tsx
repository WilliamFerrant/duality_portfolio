import type { Metadata, Viewport } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "DUALITY - William Ferrant, Fullstack Developer",
  description:
    "The portfolio of William Ferrant, a fullstack developer working between design and engineering.",
  openGraph: {
    title: "DUALITY - William Ferrant",
    description: "Two sides. One vision.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F0EEE8",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

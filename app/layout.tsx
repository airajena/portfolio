import type { Metadata, Viewport } from "next";
import { Inter, Libre_Baskerville } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Effects from "@/components/Effects";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Island from "@/components/Island";
import { prefsScript } from "@/lib/prefs-script";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter" });
const baskerville = Libre_Baskerville({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-baskerville" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.tagline,
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.tagline, url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f8f9fa", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${baskerville.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body id="top">
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <Island />
        {children}
        <Footer />
        <Effects />
        <div className="bt" aria-hidden="true">
          <div className="bt-eyes"><i /><i /></div>
          <p>waking ping…</p>
        </div>
        <Analytics />
      </body>
    </html>
  );
}

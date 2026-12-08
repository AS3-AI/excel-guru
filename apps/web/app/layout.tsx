import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_ORIGIN, STATIC_METADATA, organizationLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

const description = STATIC_METADATA.landing.description;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: STATIC_METADATA.landing.title,
    template: "%s | Excel Eazy",
  },
  description,
  applicationName: "Excel Eazy",
  openGraph: {
    title: STATIC_METADATA.landing.title,
    description,
    type: "website",
    siteName: "Excel Eazy",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  // Set in Vercel once the property is added in Google Search Console / Bing Webmaster Tools.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-disp",
  display: "swap",
  axes: ["opsz"],
});
const ui = Instrument_Sans({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf9f6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} ${code.variable}`}>
      <body>
        <JsonLd data={organizationLd()} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

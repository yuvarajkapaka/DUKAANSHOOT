import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Anek_Devanagari, Anek_Latin, Anek_Telugu } from "next/font/google";
import { NavEffects } from "@/components/nav-effects";
import { Providers } from "@/components/providers";
import { ServiceWorker } from "@/components/service-worker";
import { publicConfig } from "@/lib/server/env";
import "./globals.css";

// "Dukaan Studio" type: one superfamily, three scripts.
// Anek (Ek Type, Mumbai) is drawn for Indian scripts from the start, so English,
// Telugu and Hindi share one voice instead of a Latin face with a fallback bolted on.
// Its width axis does the work two families used to: condensed for headlines and
// prices (shop-signboard energy), normal width for reading.
// Telugu / Devanagari files are not preloaded: the browser fetches them only when
// a page actually contains those glyphs (unicode-range).
const anek = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", display: "swap", axes: ["wdth"] });
const anekTe = Anek_Telugu({ subsets: ["telugu"], variable: "--font-anek-te", display: "swap", axes: ["wdth"], preload: false });
const anekHi = Anek_Devanagari({ subsets: ["devanagari"], variable: "--font-anek-hi", display: "swap", axes: ["wdth"], preload: false });

/** runs before paint: dark mode + seller/buyer accent, so nothing flashes */
const BOOT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("ds_theme");if(t==="dark")d.classList.add("dark");d.dataset.side=location.pathname.indexOf("/seller")===0?"seller":"buyer"}catch(e){}})()`;

export const metadata: Metadata = {
  title: "DukaanShoot — Model photos for your shop",
  description: "Take a photo of a saree or kurta. Get 4 beautiful model photos in a minute. Share on WhatsApp.",
  applicationName: "DukaanShoot",
  appleWebApp: { capable: true, title: "DukaanShoot", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F2ED" },
    { media: "(prefers-color-scheme: dark)", color: "#0F0E0C" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale} className={`${anek.variable} ${anekTe.variable} ${anekHi.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body className="font-sans antialiased">
        <NavEffects />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers config={publicConfig()}>{children}</Providers>
        </NextIntlClientProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}

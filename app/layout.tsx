import type { Metadata, Viewport } from "next";
import { PwaRegistration } from "./PwaRegistration";
import { PushDiagnostics } from "./PushDiagnostics";
import "./globals.css";
import "../components/layout/responsive-nav.css";
import "./desktop.css";
import "./theme-tokens.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#5d2fff",
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.haddir.net";
const organizationId = new URL("/#organization", siteUrl).toString();

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: "حاضر",
    alternateName: ["Haddir", "منصة حاضر للتذاكر", "Haddir Ticket", "Haddir Tickets"],
    description: "حاضر منصة متخصصة في اكتشاف الفعاليات وحجز التذاكر إلكترونياً في السودان.",
    url: siteUrl,
    logo: new URL("/icons/icon-512-brand.svg", siteUrl).toString(),
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": new URL("/#website", siteUrl).toString(),
    name: "حاضر للتذاكر | فعاليات السودان",
    alternateName: ["Haddir", "Haddir Ticket", "Haddir Tickets"],
    description: "منصة حاضر للتذاكر لاكتشاف الحفلات والبازارات والمهرجانات والأمسيات الغنائية والفعاليات في مدن السودان وحجز التذاكر إلكترونياً.",
    url: siteUrl,
    inLanguage: "ar-SD",
    publisher: { "@id": organizationId },
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "حاضر للتذاكر | فعاليات وحفلات السودان – Haddir Tickets",
  description: "حاضر (Haddir) منصة حاضر للتذاكر في السودان؛ اكتشف الحفلات والبازارات والمهرجانات والأمسيات الغنائية واحجز تذاكرك إلكترونياً بسهولة.",
  appleWebApp: {
    capable: true,
    title: "حاضر",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "ar_SD",
    siteName: "حاضر",
    title: "حاضر للتذاكر | فعاليات وحفلات السودان – Haddir Tickets",
    description: "حاضر (Haddir) منصة حاضر للتذاكر في السودان؛ اكتشف الحفلات والبازارات والمهرجانات والأمسيات الغنائية واحجز تذاكرك إلكترونياً بسهولة.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "حاضر" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192-brand.svg", type: "image/svg+xml", sizes: "192x192" },
      { url: "/icons/icon-512-brand.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){try{var saved=localStorage.getItem('haddir-theme');var dark=saved?saved==='dark':!!window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.classList.toggle('theme-dark',dark);document.documentElement.style.colorScheme=dark?'dark':'light';var meta=document.querySelector('meta[name=\\\"theme-color\\\"]');if(meta)meta.setAttribute('content','#5d2fff');}catch(_){document.documentElement.dataset.theme='light';document.documentElement.classList.remove('theme-dark');document.documentElement.style.colorScheme='light';}})();",
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){window.addEventListener('beforeinstallprompt',function(event){event.preventDefault();window.__haddirInstallPrompt=event;window.dispatchEvent(new Event('haddir:beforeinstallprompt'));});window.addEventListener('appinstalled',function(){window.__haddirInstallPrompt=null;});})();",
          }}
        />
      </head>
      <body>
        <PwaRegistration />
        <PushDiagnostics />
        {children}
      </body>
    </html>
  );
}

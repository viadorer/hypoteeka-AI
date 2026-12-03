import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/auth/auth-context";
import { StructuredData } from "./structured-data";
import { getTenantConfig, getDefaultTenantId } from "@/lib/tenant/config";
import { IS_INDEXABLE } from "@/lib/site-visibility";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ConsentAwareAnalytics } from "@/components/layout/ConsentAwareAnalytics";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const tenant = getTenantConfig(getDefaultTenantId());
const isValuation = tenant.features.primaryFlow === 'valuation';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${tenant.domain}`;

const siteTitle = isValuation
  ? 'Odhad.online - Orientační odhad ceny nemovitosti zdarma'
  : 'Hypoteeka AI - Průvodce hypotékou | Kalkulačka hypotéky online';
const siteDescription = isValuation
  ? 'Zjistěte orientační tržní cenu nebo výši nájmu vaší nemovitosti. Odhad bytu, domu i pozemku zdarma a nezávazně.'
  : 'Spočítejte si orientační splátku hypotéky s AI asistentem Hugo. Kalkulačka splátky, orientační bonita, průměrná sazba podle ČNB. Konzultace se specialistou, vázaným zástupcem SAB servis s.r.o.';
const siteKeywords = isValuation
  ? ['odhad nemovitosti', 'cena nemovitosti', 'odhad bytu', 'odhad domu', 'cena pozemku', 'tržní cena', 'odhad nájmu', 'pronájem', 'odhad online', 'odhad zdarma']
  : ['hypotéka', 'hypoteční kalkulačka', 'kalkulačka hypotéky', 'splátka hypotéky', 'úroková sazba', 'bonita', 'LTV', 'DSTI', 'DTI', 'refinancování hypotéky', 'hypoteční poradce', 'hypotéka online', 'Česká národní banka', 'ČNB sazby', 'fixace hypotéky'];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteTitle,
    template: `%s | ${tenant.branding.title}`,
  },
  description: siteDescription,
  keywords: siteKeywords,
  authors: [{ name: tenant.name }],
  creator: tenant.name,
  publisher: tenant.name,
  // Dev mód (viz CLAUDE.md 2.1): noindex, dokud SITE_INDEXABLE=true.
  robots: IS_INDEXABLE
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-video-preview': -1,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      }
    : {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false },
      },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: '/',
    siteName: tenant.branding.title,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: '/og-image',
        width: 1200,
        height: 630,
        alt: tenant.branding.title,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/og-image'],
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
  category: isValuation ? 'real estate' : 'finance',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: tenant.branding.primaryColor,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <head>
        {/* Material Symbols Outlined — ikonový font pro UI.
            Musí být v <head>, ne v @import globals.css (Tailwind v4 ho nezpracuje). */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        />
        {/* iOS standalone app-like behavior (add to home screen) */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={tenant.branding.title} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-surface text-on-surface`}>
        <StructuredData />
        {tenant.gaId && <ConsentAwareAnalytics gaId={tenant.gaId} />}
        <AuthProvider>
          {children}
        </AuthProvider>
        <CookieConsent />
      </body>
    </html>
  );
}

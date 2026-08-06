import type {
  Metadata,
  Viewport,
} from "next";
import {
  Geist,
  Geist_Mono,
} from "next/font/google";
import type { ReactNode } from "react";

import PwaRegister from "@/components/pwa/pwa-register";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),

  title: {
    default: "Novera Bank",
    template: "%s | Novera Bank",
  },

  description:
    "Premium digital banking for secure accounts, international transfers, cards, payments, withdrawals and loans.",

  applicationName: "Novera Bank",

  manifest: "/manifest.webmanifest",

  authors: [
    {
      name: "Novera Bank",
    },
  ],

  creator: "Novera Bank",
  publisher: "Novera Bank",

  keywords: [
    "Novera Bank",
    "digital banking",
    "online banking",
    "international transfers",
    "bank cards",
    "personal loans",
    "business loans",
    "money management",
  ],

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  icons: {
    icon: [
      {
        url: "/favicon.png",
        type: "image/png",
      },
      {
        url: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],

    shortcut: [
      {
        url: "/favicon.png",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },

  appleWebApp: {
    capable: true,
    title: "Novera Bank",
    statusBarStyle: "black-translucent",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Novera Bank",
    title: "Novera Bank",
    description:
      "Premium digital banking for secure accounts, international transfers, cards, payments, withdrawals and loans.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Novera Bank",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Novera Bank",
    description:
      "Premium digital banking for secure accounts, international transfers, cards, payments, withdrawals and loans.",
    images: ["/logo.png"],
  },

  robots: {
    index: true,
    follow: true,
  },

  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title":
      "Novera Bank",
    "apple-mobile-web-app-status-bar-style":
      "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#010817",
  colorScheme: "light",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#f7f8fb] font-sans text-slate-950 antialiased">
        <PwaRegister />

        {children}
      </body>
    </html>
  );
}
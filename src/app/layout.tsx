import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SettingsDialog } from "@/components/SettingsDialog";
import { WelcomeTour } from "@/components/WelcomeTour";
import { AppProfilesDialog } from "@/components/AppProfilesDialog";
import { AppMemoryDialog } from "@/components/AppMemoryDialog";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { advertiserSignInHandoff } from "@/lib/analytics-head";
import { AccountBootstrap } from "@/components/AccountState";
import "./globals.css";
import "./not-found.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gimmethesauce.com"),
  alternates: { canonical: "./" },
  title: {
    default: "GimmeTheSauce — AI mentors for app & SaaS builders",
    template: "%s · GimmeTheSauce",
  },
  description:
    "Describe your product problem. Sauce matches you with AI mentors grounded in founder interviews, public posts and specialist research.",
  openGraph: {
    siteName: "GimmeTheSauce",
    title: "GimmeTheSauce — AI mentors for app & SaaS builders",
    description:
      "Describe your product problem. Find the right AI mentors, grounded in founder interviews, public posts and specialist research.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#07070a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head suppressHydrationWarning dangerouslySetInnerHTML={{ __html: advertiserSignInHandoff +
        '<script async src="https://elu.dev/v1/elu_pk_live_WDcAp22groVpgPDXRnGuMTBnAG.js"></script>' }} />
      <body className="min-h-full flex flex-col bg-bg text-text">
        <AccountBootstrap />
        {children}
        <SettingsDialog />
        <AppProfilesDialog />
        <AppMemoryDialog />
        <Suspense fallback={null}><WelcomeTour /></Suspense>
        <SiteAnalytics />
      </body>
    </html>
  );
}

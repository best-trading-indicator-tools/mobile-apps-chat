import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SettingsDialog } from "@/components/SettingsDialog";
import { WelcomeTour } from "@/components/WelcomeTour";
import { AppProfilesDialog } from "@/components/AppProfilesDialog";
import { AppMemoryDialog } from "@/components/AppMemoryDialog";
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
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: {
    default: "Sauce — founders & growth experts",
    template: "%s · Sauce",
  },
  description:
    "Chat with AI personas of app founders and experts in paywalls, SEO / GEO / AEO, UGC and launch videos. Grounded in curated public posts and interviews.",
  openGraph: {
    title: "Sauce — founders & growth experts",
    description:
      "AI personas of app founders, grounded in curated public posts and interviews. Plus experts in paywalls, SEO / GEO / AEO, UGC and launch videos.",
    type: "website",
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
      <body className="grain min-h-full flex flex-col bg-bg text-text">
        {children}
        <SettingsDialog />
        <AppProfilesDialog />
        <AppMemoryDialog />
        <Suspense fallback={null}><WelcomeTour /></Suspense>
      </body>
    </html>
  );
}

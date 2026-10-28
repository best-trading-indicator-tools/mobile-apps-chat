import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SettingsDialog } from "@/components/SettingsDialog";
import { WelcomeTour } from "@/components/WelcomeTour";
import "./globals.css";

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
    default: "Sauce — founders, paywalls & search",
    template: "%s · Sauce",
  },
  description:
    "Chat with AI personas of app founders, review paywalls, explore SEO / GEO / AEO, and dictate your questions. Grounded in curated public posts and interviews.",
  openGraph: {
    title: "Sauce — founders, paywalls & search",
    description:
      "AI personas of app founders, grounded in curated public posts and interviews. Plus paywall and SEO / GEO / AEO experts.",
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
        <WelcomeTour />
      </body>
    </html>
  );
}

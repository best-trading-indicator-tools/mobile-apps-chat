import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "Lost in the sauce? Find a persona or head back to the Sauce homepage.",
};

export default function NotFound() {
  return (
    <div className="not-found-page">
      <header className="not-found-header">
        <Link href="/" aria-label="Sauce home" className="not-found-logo sauce-text">
          sauce
        </Link>
        <span className="not-found-status">404 / Page not found</span>
      </header>

      <main className="not-found-main">
        <div className="not-found-artwork" aria-hidden="true">
          <span className="not-found-number">4</span>
          <svg className="not-found-bottle" viewBox="0 0 220 300" fill="none" focusable="false">
            <defs>
              <linearGradient id="missing-sauce" x1="62" y1="82" x2="174" y2="252" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ff964a" />
                <stop offset="0.45" stopColor="#ff6a2b" />
                <stop offset="1" stopColor="#e92452" />
              </linearGradient>
              <linearGradient id="bottle-glass" x1="70" y1="60" x2="166" y2="244" gradientUnits="userSpaceOnUse">
                <stop stopColor="#29282d" />
                <stop offset="1" stopColor="#111114" />
              </linearGradient>
            </defs>
            <ellipse cx="115" cy="279" rx="59" ry="5" fill="#ff6a2b" opacity="0.08" />
            <g transform="rotate(14 110 150)">
              <path d="M95 25h30l5 35H90l5-35Z" fill="#16161a" stroke="#4c4747" />
              <path d="M99 28v25m8-25v25m8-25v25m8-25v25" stroke="#5d5552" strokeWidth="2" />
              <rect x="88" y="55" width="44" height="12" rx="4" fill="#322e2e" stroke="#5d5552" />
              <path d="M93 67v22c0 12-30 20-30 45v103c0 13 8 20 20 20h54c12 0 20-7 20-20V134c0-25-30-33-30-45V67H93Z" fill="url(#bottle-glass)" stroke="#63514b" strokeWidth="1.5" />
              <path d="M68 219c16 9 30 2 43 4 14 2 27 11 41 8v7c0 10-6 14-16 14H84c-10 0-16-4-16-14v-19Z" fill="url(#missing-sauce)" />
              <path d="M80 126c-3 6-4 13-4 21v31" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" strokeLinecap="round" />
              <path d="M137 113c7 7 10 14 10 24" stroke="#ffb36b" strokeOpacity="0.24" strokeWidth="2" strokeLinecap="round" />
              <rect x="58" y="143" width="104" height="68" rx="3" fill="url(#missing-sauce)" />
              <path d="M58 151h104M58 203h104" stroke="#151014" strokeOpacity="0.2" />
              <text x="110" y="184" textAnchor="middle" fill="#fff5ec" fontFamily="var(--font-instrument-serif), Georgia, serif" fontSize="39" fontStyle="italic">sauce</text>
              <text x="110" y="198" textAnchor="middle" fill="#30130d" fontFamily="var(--font-geist-mono), monospace" fontSize="5.5" letterSpacing="2">LAST DROP OF ADVICE</text>
            </g>
            <path d="m182 62 6-11m4 23 12-2M42 209l-12 4" stroke="#ff9b66" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="not-found-number">4</span>
        </div>

        <h1 className="not-found-title">Lost in the <span className="sauce-text">sauce?</span></h1>
        <p className="not-found-description">
          This page doesn’t exist, or the link has changed.
          <br className="not-found-lineBreak" /> Let’s get you back to the good stuff.
        </p>
        <nav aria-label="Page recovery" className="not-found-actions">
          <Link href="/start" className="not-found-primary">
            Find your persona
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
              <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link href="/" className="not-found-secondary">Back to home</Link>
        </nav>
      </main>

      <footer className="not-found-footer">Wrong page. Still good company.</footer>
    </div>
  );
}

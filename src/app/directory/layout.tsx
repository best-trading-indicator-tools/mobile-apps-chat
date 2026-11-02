import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';

export default function DirectoryLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-3xl px-6 py-10 text-muted">
    <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo /></Link>
    <article className="my-12 space-y-5 leading-relaxed [&_h1]:text-4xl [&_h1]:font-semibold [&_h1]:text-text [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-text [&_a]:text-sauce [&_a]:underline">{children}</article>
    <nav aria-label="Connector information" className="flex flex-wrap gap-5 border-t border-line pt-6 text-sm">
      <Link href="/directory">Connector guide</Link><Link href="/directory/privacy">Privacy</Link>
      <Link href="/directory/terms">Terms of use</Link><Link href="/directory/support">Support</Link>
    </nav>
  </main>;
}

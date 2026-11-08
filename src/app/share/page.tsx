import type { Metadata } from 'next';
import { SharedChatReader } from './SharedChatReader';

export const metadata: Metadata = {
  title: 'Shared chat', description: 'Read a shared Sauce mentor conversation.',
  robots: { index: false, follow: false }, referrer: 'no-referrer',
  openGraph: { title: 'Shared chat · GimmeTheSauce', description: 'Read a shared Sauce mentor conversation.' },
};

export default function SharedChatPage() {
  return <SharedChatReader />;
}

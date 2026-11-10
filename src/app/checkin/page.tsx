import type { Metadata } from 'next';
import { CheckInResponse } from './CheckInResponse';

export const metadata: Metadata = {
  title: 'Mentor check-in', description: 'Record how your tracked test went.',
  robots: { index: false, follow: false }, referrer: 'no-referrer',
};

export default function CheckInPage() {
  return <CheckInResponse />;
}

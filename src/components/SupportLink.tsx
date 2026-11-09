'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import styles from './SupportLink.module.css';

const noopSubscribe = () => () => {};

export function SupportLink({ surface }: { surface: 'chat' | 'workspace' | 'call' }) {
  const pathname = usePathname();
  const device = useSyncExternalStore(noopSubscribe, () => navigator.userAgent, () => '');

  const page = surface === 'call' ? pathname + ' (voice call)' : pathname;
  const body = [
    'Bug report or feature request?',
    'What were you trying to do?',
    'What happened, or what would you like Sauce to do?',
    'Screenshot (optional):',
    'Page: ' + page + '\r\nDevice / browser: ' + device,
  ].join('\r\n\r\n');
  const href = `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent('[Sauce] Feedback')}&body=${encodeURIComponent(body)}`;

  return <a className={`${styles.link} ${styles[surface]}`} href={href} aria-label="Support">
    <span className={styles.disc}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 13v-2a8 8 0 0 1 16 0v5a5 5 0 0 1-5 5h-2" />
        <rect x="3" y="10" width="4.5" height="7" rx="2" /><rect x="16.5" y="10" width="4.5" height="7" rx="2" />
      </svg>
    </span>
    <span aria-hidden="true" className={styles.label}>Support</span>
  </a>;
}

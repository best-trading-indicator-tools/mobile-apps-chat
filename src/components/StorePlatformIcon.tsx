import type { StorePlatform } from '@/lib/app-profile';

export function StorePlatformIcon({ platform }: { platform: StorePlatform }) {
  return <svg viewBox="0 0 24 24" role="img" aria-label={platform === 'apple' ? 'iOS' : 'Android'}
    className={`h-4 w-4 shrink-0 ${platform === 'apple' ? 'text-[#e7e5e4]' : 'text-[#3ddc84]'}`} fill="currentColor">
    <title>{platform === 'apple' ? 'Apple · iOS' : 'Android'}</title>
    {platform === 'apple'
      ? <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.75 3.08.81 1.18-.24 2.31-.94 3.57-.85 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3c.29 2.58-2.34 4.5-3.74 4.25Z" />
      : <>
        <path d="m6.5 7-2-3.5m13 3.5 2-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path fillRule="evenodd" d="M2 18v-1a10 10 0 0 1 20 0v1H2Zm5.5-6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
      </>}
  </svg>;
}

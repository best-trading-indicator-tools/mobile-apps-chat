export function CallIcon({ name = 'phone', size = 22 }: { name?: 'phone' | 'mute' | 'mic' | 'captions' | 'close' | 'settings' | 'send' | 'hangup' | 'app' | 'invite' | 'pause' | 'play' | 'attach'; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {name === 'phone' ? <path d="M4 3h4l2 5-3 2c1.5 3 3 4.5 6 6l2-3 5 2v4c0 1.1-.9 2-2 2C10 21 3 14 3 6c0-1.1.4-3 1-3Z" />
      : name === 'close' ? <path d="m6 6 12 12M18 6 6 18" />
      : name === 'pause' ? <path d="M9 5v14M15 5v14" strokeWidth="2.5" />
      : name === 'play' ? <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5Z" />
      : name === 'send' ? <path d="M12 19V5m-6 6 6-6 6 6" />
      : name === 'attach' ? <path d="m8 12 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9m-7 12 9-9" />
      : name === 'hangup' ? <path d="M3.2 15.5 5 17l4-2v-3a13 13 0 0 1 6 0v3l4 2 1.8-1.5a2 2 0 0 0 .2-3C16.4 7.8 7.6 7.8 3 12.5a2 2 0 0 0 .2 3Z" />
      : name === 'captions' ? <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 10H8v4h2m6-4h-2v4h2" /></>
      : name === 'app' ? <><rect x="5" y="2" width="14" height="20" rx="3" /><path d="M10 18h4" /></>
      : name === 'invite' ? <><circle cx="9" cy="7" r="3" /><path d="M3 21v-2a6 6 0 0 1 12 0v2M19 8v6m-3-3h6" /></>
      : name === 'settings' ? <><path d="M4 7h16M4 17h16" /><circle cx="9" cy="7" r="3" fill="currentColor" /><circle cx="15" cy="17" r="3" fill="currentColor" /></>
      : <><rect x="9" y="2" width="6" height="13" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8" />{name === 'mute' && <path d="m3 3 18 18" strokeWidth="2.5" />}</>}
  </svg>;
}

"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { trapDialogFocus } from './dialog-focus';

type ImageReference = { src: string; label: string; download?: string };
const OpenImage = createContext<((image: ImageReference) => void) | null>(null);

export function ChatImageViewer({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<ImageReference | null>(null);
  return <OpenImage.Provider value={setImage}>
    {children}
    {image && <ExpandedImage image={image} onDismiss={() => setImage(null)} />}
  </OpenImage.Provider>;
}

export function ImageZoom({ src, label, download, children, className = '' }: ImageReference & { children: ReactNode; className?: string }) {
  const open = useContext(OpenImage);
  if (!open) return <a href={src} download={download} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  return <button type="button" aria-haspopup="dialog" aria-label={`Enlarge image: ${label}`}
    className={`cursor-zoom-in ${className}`} onClick={() => open({ src, label, download })}>{children}</button>;
}

function ExpandedImage({ image, onDismiss }: { image: ImageReference; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), scroller = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1, height: 1 }), [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  function close() {
    dialog.current?.close();
    onDismiss();
  }
  function toggleZoom() {
    setZoomed(!zoomed);
    scroller.current?.scrollTo(0, 0);
  }
  const fitWidth = `min(calc(100vw - 24px), calc((100dvh - 80px) * ${size.width / size.height}))`;
  const width = zoomed ? `max(${size.width}px, calc(${fitWidth} * 2))` : fitWidth;
  return <dialog ref={dialog} onCancel={e => { e.preventDefault(); close(); }} onKeyDown={trapDialogFocus}
    aria-label={`Expanded image: ${image.label}`} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-[#0c0c0e] p-0 text-white backdrop:bg-[#0c0c0e] open:flex open:flex-col">
    <div className="flex h-14 shrink-0 items-center justify-end gap-2 px-3">
      {image.download && <a href={image.src} download={image.download} className="rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800">Download</a>}
      {!failed && <button type="button" onClick={toggleZoom} aria-pressed={zoomed} className="rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800">{zoomed ? 'Fit to screen' : 'Zoom in'}</button>}
      <button type="button" autoFocus onClick={close} aria-label="Close enlarged image" className="grid size-11 place-items-center rounded-lg text-2xl text-white hover:bg-zinc-800">×</button>
    </div>
    <div ref={scroller} className="min-h-0 flex-1 overflow-auto overscroll-contain" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="flex min-h-full w-max min-w-full items-center justify-center p-3" onClick={e => { if (e.target === e.currentTarget) close(); }}>
        {failed ? <p role="status" className="text-sm text-zinc-300">This image couldn’t load.</p> :
          <button type="button" onClick={toggleZoom} aria-label={zoomed ? 'Fit image to screen' : 'Zoom into image'} style={{ width }} className={zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.src} alt={image.label} referrerPolicy="no-referrer" className="block h-auto w-full"
              onLoad={e => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })} onError={() => setFailed(true)} />
          </button>}
      </div>
    </div>
  </dialog>;
}

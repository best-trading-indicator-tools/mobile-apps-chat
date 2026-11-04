"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./LandingFeatures.module.css";

/** One short, on-screen sequence. Content stays readable without JS or motion. */
export function LandingMotion({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.revealed = "true";
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`${styles.motion} ${className}`}>{children}</div>;
}

import { useEffect, useRef, useState } from 'react';

/**
 * React Bits-inspired smooth numeric counter (DavidHDev/react-bits pattern).
 * Respects prefers-reduced-motion and renders tabular-nums without layout shift.
 */
export default function CountUp({ to = 0, duration = 480, suffix = '', className = '' }) {
  const [display, setDisplay] = useState(to);
  const prevRef = useRef(to);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = to;
    if (startVal === to) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(to);
      return;
    }

    let rafId;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (to - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [to, duration]);

  return (
    <span className={`font-mono-num ${className}`}>
      {display}
      {suffix}
    </span>
  );
}

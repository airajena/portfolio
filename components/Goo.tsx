"use client";

import Link, { type LinkProps } from "next/link";
import { useEffect, useRef } from "react";
import { play, usePrefs } from "@/lib/prefs";

/**
 * The sticky button, for the few links that matter most. It is a plain glossy
 * pill without WebGL, without JavaScript, or with motion switched off.
 */
export default function Goo({ children, className = "", ...link }: LinkProps & { children: React.ReactNode; className?: string; tabIndex?: number; "aria-hidden"?: "true" }) {
  const { motion } = usePrefs();
  const button = useRef<HTMLAnchorElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const hand = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!motion) return;
    const el = button.current!;
    let stop: (() => void) | null = null;
    let gone = false;
    // The engine loads when the button is about a screen away.
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const { createGoo } = await import("@/lib/goo");
        if (gone) return;
        stop = createGoo(el, back.current!, hand.current!, play);
        if (stop) el.classList.add("wet");
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      stop?.();
      el.classList.remove("wet");
    };
  }, [motion]);

  return (
    <Link {...link} className={`goo ${className}`} ref={button}>
      <canvas ref={back} aria-hidden="true" />
      <span>{children}</span>
      <canvas ref={hand} aria-hidden="true" />
    </Link>
  );
}

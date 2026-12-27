"use client";

import { useEffect, useState } from "react";
import { play, usePrefs } from "@/lib/prefs";

const PACE = 20; // ms per character
/** A breath after punctuation, so it reads like someone writing. */
const pause = (c: string) => (/[.?!]/.test(c) ? 260 : /[,:;]/.test(c) ? 110 : 0);

/**
 * Text that types itself out behind a cursor. The unwritten part already holds
 * its place, so nothing below moves. A click finishes it. Screen readers get the
 * whole text at once, and so does everyone when motion is off.
 */
export default function Typed({ bold = "", text, className }: { bold?: string; text: string; className: string }) {
  const { motion } = usePrefs();
  const full = bold ? `${bold} ${text}` : text;
  const [shown, setShown] = useState(0);
  const n = motion ? shown : full.length;

  useEffect(() => {
    if (!motion) return;
    let i = 0;
    let due = performance.now() + 220;
    let raf = requestAnimationFrame(function type(now) {
      const before = i;
      while (i < full.length && now >= due) {
        const c = full[i++];
        // A point inside a number is not the end of a sentence.
        due += PACE + (i === full.length || /\s/.test(full[i]) ? pause(c) : 0);
      }
      if (i !== before) {
        if (Math.floor(i / 4) !== Math.floor(before / 4)) play("key");
        setShown((s) => Math.max(s, i));
      }
      if (i < full.length) raf = requestAnimationFrame(type);
    });
    const finish = () => {
      cancelAnimationFrame(raf);
      setShown(full.length);
    };
    addEventListener("ping:finish", finish);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("ping:finish", finish);
    };
  }, [full, motion]);

  const cut = bold.length;
  const rest = full.slice(cut);
  const at = Math.max(0, n - cut);
  const caret = n < full.length && <i className="ty-c" />;
  return (
    <>
      <p className="sr" aria-live="polite">{full}</p>
      <p className={className} aria-hidden="true" onClick={() => dispatchEvent(new Event("ping:finish"))}>
        {bold && <b>{bold.slice(0, n)}{n < cut && caret}<span className="ty-r">{bold.slice(n)}</span></b>}
        {rest.slice(0, at)}
        {n >= cut && caret}
        <span className="ty-r">{rest.slice(at)}</span>
      </p>
    </>
  );
}

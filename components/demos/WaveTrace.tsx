"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/prefs";

// The ArthaMatrix balance sheet: twelve queries in a line, then three waves.
// Bar lengths are illustrative; the totals are the real ones.
const LEN = [9, 7, 10, 6, 9, 8, 7, 11, 8, 9, 7, 9];
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
// row -> [wave, width]; the missing rows are answered by snapshots and caches
const WAVE: Record<number, [number, number]> = { 0: [0, 30], 2: [0, 34], 4: [0, 26], 6: [0, 38], 8: [1, 26], 9: [1, 30], 11: [2, 24] };
const AT = [0, 40, 72];

export default function WaveTrace() {
  const { motion } = usePrefs();
  const [after, setAfter] = useState(false);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!motion || !auto) return;
    const t = setInterval(() => setAfter((a) => !a), 4200);
    return () => clearInterval(t);
  }, [motion, auto]);

  const pick = (v: boolean) => {
    setAuto(false);
    setAfter(v);
  };

  return (
    <div className="panel night wave">
      <div className="dm-hd">
        <span className="dm-k">GET /balance-sheet</span>
        <div className="seg" role="group" aria-label="Trace">
          <button type="button" aria-pressed={!after} onClick={() => pick(false)}>In line</button>
          <button type="button" aria-pressed={after} onClick={() => pick(true)}>In waves</button>
        </div>
      </div>
      <p className="wave-n" aria-hidden="true">{after ? <>500<small>ms</small></> : <>21<small>s</small></>}</p>
      <div className={`wave-rows${after ? " on" : ""}`} role="img" aria-label={after ? "Seven queries in three parallel waves, 500 milliseconds in total" : "Twelve queries one after another, 21 seconds in total"}>
        {LEN.map((w, i) => {
          const wave = WAVE[i];
          const style = !after
            ? { left: `${START[i]}%`, width: `${w}%` }
            : wave
              ? { left: `${AT[wave[0]]}%`, width: `${wave[1]}%` }
              : { left: "0%", width: "2%", opacity: 0.25 };
          return (
            <span key={i}>
              <i className={after && wave ? `w${wave[0]}` : ""} style={{ ...style, transitionDelay: `${i * 22}ms` }} />
            </span>
          );
        })}
      </div>
      <p className="dm-note">{after ? "Four, then two, then one. The rest come from snapshots and caches." : "Twelve queries, each waiting for the last."} Bar lengths are illustrative.</p>
    </div>
  );
}

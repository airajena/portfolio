"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/prefs";

// The same report, before and after, in real time. The wait is the point.
const OLD = 21000;
const NEW = 500;

export default function Race() {
  const [ms, setMs] = useState<number | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const run = () => {
    cancelAnimationFrame(raf.current);
    play("tick");
    const t0 = performance.now();
    let rang = false;
    const tick = (t: number) => {
      const n = Math.max(0, t - t0);
      setMs(Math.min(OLD, n));
      if (n >= NEW && !rang) {
        rang = true;
        play("elect");
      }
      if (n < OLD) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const at = ms ?? OLD;
  const going = ms !== null && ms < OLD;
  const line = ms === null ? "It takes 21 seconds. That’s the point." : at < NEW ? "Go." : going ? `New one finished. You could have run it ${Math.floor(at / NEW)} times by now.` : "That was every balance sheet, before.";

  return (
    <div className="race rv">
      <span className="it-k">ArthaMatrix, balance sheet API</span>
      <h3>Race the old report against the new one.</h3>
      <div className="lanes">
        <div className="lane">
          <div className="lane-h"><span>Before</span><b>{(at / 1000).toFixed(1)}s</b></div>
          <div className="lane-t"><i style={{ transform: `scaleX(${at / OLD})` }} /></div>
        </div>
        <div className="lane new">
          <div className="lane-h"><span>After</span><b>{(Math.min(at, NEW) / 1000).toFixed(1)}s</b></div>
          <div className="lane-t"><i style={{ transform: `scaleX(${Math.min(1, at / NEW)})` }} /></div>
        </div>
      </div>
      <div className="race-f">
        <button className="btn white sm" type="button" onClick={run}>{going ? "Restart" : "Run the race"}</button>
        <span>{line}</span>
      </div>
    </div>
  );
}

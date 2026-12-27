"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPit, type Pit } from "@/lib/pit";
import { play, usePrefs } from "@/lib/prefs";
import { site } from "@/lib/site";

const letters = [
  ...[...site.first].map((c) => ({ c, serif: false })),
  null,
  ...[...site.last].map((c) => ({ c, serif: true })),
];

/** Local time where Aira works, updated each minute. */
function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()));
    tick();
    const t = setInterval(tick, 20_000);
    return () => clearInterval(t);
  }, []);
  return <>{now ? `${now} IST` : "IST"}</>;
}

export default function Footer() {
  const { motion } = usePrefs();
  const box = useRef<HTMLDivElement>(null);
  const pit = useRef<Pit | null>(null);
  const [state, setState] = useState<"clean" | "dropped" | "busy">("clean");

  useEffect(() => {
    // Positions are measured once, so a real resize puts the name back.
    let w = innerWidth;
    const reset = () => {
      if (innerWidth === w) return;
      w = innerWidth;
      pit.current?.destroy();
      pit.current = null;
      setState("clean");
    };
    addEventListener("resize", reset);
    return () => {
      removeEventListener("resize", reset);
      pit.current?.destroy();
    };
  }, []);

  const run = async () => {
    if (state === "busy") return;
    setState("busy");
    if (pit.current) {
      play("elect");
      await pit.current.restore();
      pit.current = null;
      setState("clean");
    } else {
      play("drop");
      pit.current = await createPit(box.current!, [...box.current!.querySelectorAll<HTMLElement>("[data-body]")], { start: "toss" });
      setState("dropped");
    }
  };

  return (
    <footer className="ft">
      <div className="ft-pit" ref={box}>
        <p className="ft-mark" role="img" aria-label={site.name}>
          {letters.map((l, i) => (l ? <span key={i} data-body="" className={l.serif ? "srf" : ""}>{l.c}</span> : <span key={i} className="gap" />))}
        </p>
        {motion && (
          <button className="cmd ft-cmd" type="button" onClick={run} disabled={state === "busy"}>
            {state === "dropped" ? "git restore ." : "rm -rf ./name"}
          </button>
        )}
      </div>
      <p className="ft-now">
        <span className="tag now">Now</span>
        {site.now}
      </p>
      <div className="ft-col">
        <div>
          <p className="ft-k">Site</p>
          <ul className="ft-links">
            {site.nav.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="ft-k">Elsewhere</p>
          <ul className="ft-links">
            {site.social.map((l) => (
              <li key={l.href}><a href={l.href} target="_blank" rel="noopener">{l.label}</a></li>
            ))}
            <li><a href={site.resume} target="_blank" rel="noopener">Resume (PDF)</a></li>
          </ul>
        </div>
        <div>
          <p className="ft-k">Local time</p>
          <p className="ft-v"><Clock /><br />{site.base}. {site.status}.</p>
        </div>
        <div>
          <p className="ft-k">Made with</p>
          <p className="ft-v">Next.js, TypeScript and matter-js. Design language after <a href="https://mpranav.com" target="_blank" rel="noopener">M.Pranav</a>. Ping searches this site and never makes things up.</p>
        </div>
      </div>
      <div className="ft-base">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

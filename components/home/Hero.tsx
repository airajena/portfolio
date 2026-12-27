"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Bot from "@/components/home/Bot";
import LeaderDots from "@/components/home/LeaderDots";
import { Mark } from "@/components/Icon";
import { startTour } from "@/components/Island";
import { log, site } from "@/lib/site";

const personas = ["backend engineer", "GSoC ’26", "LeetCode Knight", "open source"];

/** The name rolls away on hover to show another side. */
function Name() {
  const [side, setSide] = useState(-1);
  const next = useRef(0);
  const show = () => setSide(next.current++ % personas.length);
  const text = side < 0 ? site.name : personas[side];
  return (
    <span className={`nm${side < 0 ? "" : " rolled"}`} onPointerEnter={(e) => e.pointerType === "mouse" && show()} onPointerLeave={() => setSide(-1)} onClick={show}>
      <span className="sr">{site.name}</span>
      <span aria-hidden="true" key={side} className="nm-t">
        {[...text].map((c, i) => <i key={i} style={{ animationDelay: `${i * 14}ms` }}>{c}</i>)}
      </span>
    </span>
  );
}

export default function Hero() {
  const sel = useRef<HTMLSpanElement>(null);
  const [dim, setDim] = useState("");
  useEffect(() => {
    const el = sel.current!;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setDim(`${Math.round(r.width)} × ${Math.round(r.height)}`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const last = log[log.length - 1].at + 2;

  return (
    <section className="hx" aria-label="Introduction">
      <div className="hx-in">
        <div className="hx-spec">
          <p className="spec-tag"><i />{site.status}</p>
          <span className="ld-line" aria-hidden="true" />
          <h1 className="hx-h1">
            <span className="hx-ln l1" data-solid=""><i className="xg a" /><i className="xg b" /><Name /></span>
            <span className="hx-ln l2">
              builds{" "}
              <span className="hx-sel" ref={sel} data-solid="">
                <i className="k a" /><i className="k b" /><i className="k c" /><i className="k d" />
                fast backends
                <Bot />
                <span className="hx-dim" aria-hidden="true">{dim}</span>
              </span>
            </span>
            <span className="hx-ln l3" data-solid="">that stay <span className="srf hl keep">correct<b>.</b></span></span>
          </h1>
          <p className="hx-lede">I work on the parts nobody sees until they break: the queries, queues, caches and pipelines behind financial software. SDE‑I at BLG Technologies, GSoC 2026 at Apache Fineract. {site.base}.</p>
          <div className="hx-cta">
            <Link className="btn" href="/work" data-solid="">See the work <span className="ar">→</span></Link>
            <a className="btn line" href={site.resume} target="_blank" rel="noopener" aria-label="Resume (PDF, opens in a new tab)" data-solid="">Resume</a>
            <span className="hx-soc">
              {site.social.map((s) => s.label !== "X" && (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={`${s.label} (opens in a new tab)`} data-cur={s.label} data-solid=""><Mark name={s.label} /></a>
              ))}
            </span>
            <button className="lnk" type="button" onClick={startTour}><span>Take the <span className="wide">one-minute </span>tour</span> <span className="ar">→</span></button>
          </div>
        </div>
        <LeaderDots />
      </div>

      <div className="ruler">
        <nav className="trk" data-floor="" aria-label="Career log">
          {log.map((e, i) => (
            <Link key={e.month} href={e.href} className={`tk${i < 2 ? " l" : ""}${i > log.length - 3 ? " r" : ""}`} style={{ left: `${(e.at / last) * 100}%` }}>
              <i />
              <span className="tip"><em>{e.month}</em>{e.line}</span>
            </Link>
          ))}
        </nav>
        <div className="hud" aria-hidden="true">
          <p>git log · Feb 2025</p>
          <p>HEAD</p>
        </div>
        <a className="cue" href="#work" aria-label="Scroll to the work">Scroll<i /></a>
      </div>
    </section>
  );
}

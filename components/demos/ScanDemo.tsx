"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefs } from "@/lib/prefs";

// 10,000 rows, one dot each. Read them all, or read the page someone looks at.
const COLS = 125;
const ROWS = 80;

export default function ScanDemo() {
  const { motion } = usePrefs();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"all" | "page">("all");
  const [run, setRun] = useState(0);
  const [read, setRead] = useState(0);

  useEffect(() => {
    const el = canvas.current!;
    const target = mode === "all" ? COLS * ROWS : 25;
    let raf = 0;
    let t0 = 0;
    const paint = (n: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      const c = el.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const cw = w / COLS;
      const ch = h / ROWS;
      const s = Math.max(1, Math.min(cw, ch) * 0.62);
      for (let i = 0; i < COLS * ROWS; i++) {
        c.fillStyle = i < n ? (mode === "all" ? "#d93025" : "#0b57d0") : "#dadce0";
        const big = mode === "page" && i < n;
        c.fillRect((i % COLS) * cw, Math.floor(i / COLS) * ch, big ? cw : s, big ? ch : s);
      }
    };
    const frame = (t: number) => {
      t0 ||= t;
      const k = Math.min(1, (t - t0) / (mode === "all" ? 3200 : 120));
      const n = Math.round(target * k);
      paint(n);
      setRead(n);
      if (k < 1) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (motion) raf = requestAnimationFrame(frame);
      else {
        paint(target);
        setRead(target);
      }
    });
    io.observe(el);
    const ro = new ResizeObserver(() => paint(target));
    const arm = setTimeout(() => ro.observe(el), 3600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(arm);
      io.disconnect();
      ro.disconnect();
    };
  }, [mode, run, motion]);

  const go = (m: "all" | "page") => {
    setMode(m);
    setRun((r) => r + 1);
  };

  return (
    <div className="dm">
      <div className="dm-hd">
        <span className="dm-k">indents, 10,000 rows</span>
        <span className="dm-c"><b>{read.toLocaleString("en-US")}</b> rows read</span>
      </div>
      <canvas ref={canvas} className="scan" role="img" aria-label={`${mode === "all" ? "10,000" : "25"} of 10,000 rows read`} />
      <div className="dm-ft">
        <div className="seg lt" role="group" aria-label="Query">
          <button type="button" aria-pressed={mode === "all"} onClick={() => go("all")}>SELECT *</button>
          <button type="button" aria-pressed={mode === "page"} onClick={() => go("page")}>LIMIT 25</button>
        </div>
      </div>
    </div>
  );
}

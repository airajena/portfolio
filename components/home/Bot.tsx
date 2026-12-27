"use client";

import { useEffect, useRef } from "react";
import { createBot, TICK, type Bot as Engine } from "@/lib/bot";
import { play, usePrefs } from "@/lib/prefs";

const SKY = 46; // units of canvas above the headline box

/**
 * The robot that works on the headline box: builds, breaks, fixes, ships, naps.
 * The engine draws it; this places it, keeps it clear of the name, and lets
 * people knock it to pieces.
 */
export default function Bot() {
  const { motion } = usePrefs();
  const root = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const engine = useRef<Engine | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const btn = button.current!;
    const tip = bubble.current!;
    const host = root.current!.parentElement!; // the headline box
    const line = host.closest(".hx-ln")!;
    const name = line.parentElement!.querySelector(".nm")!;
    const ctx = el.getContext("2d")!;
    let css = 3; // css pixels per unit
    let clear = 0; // where the words on the left end
    let low = false; // no room for the bubble under the island
    let raf = 0;
    let last = 0;
    let owed = 0;
    let visible = false;
    let heard = 0; // the robot is silent at work; it makes noise for a while after you hit it

    const bot = createBot(ctx, {
      say: (text) => {
        if (text) tip.textContent = text;
        tip.classList.toggle("on", !!text);
      },
      sound: (kind) => performance.now() < heard && play(kind),
    });
    engine.current = bot;
    const hear = () => (heard = performance.now() + 9000);
    btn.addEventListener("pointerdown", hear);
    btn.addEventListener("keydown", hear);

    const follow = () => {
      btn.style.transform = `translateX(${bot.x * css - btn.offsetWidth / 2}px)`;
      // Keep the bubble on the screen and off the name.
      const half = tip.offsetWidth / 2 + 8;
      const max = document.documentElement.clientWidth - host.getBoundingClientRect().left - half;
      const at = bot.x * css;
      const want = low ? at - bot.toward * (half + 11 * css) : at;
      const left = Math.min(max, Math.max(clear + half, want));
      tip.style.left = `${left}px`;
      tip.style.setProperty("--tip", `${at - left}px`);
    };

    const measure = () => {
      const dpr = Math.min(3, devicePixelRatio || 1);
      const box = host.getBoundingClientRect();
      // Slightly smaller where the box is short, so the props stay clear of the name.
      css = Math.min(box.width / 130, Math.max(1.75, parseFloat(getComputedStyle(host).fontSize) / 30));
      // Dense screens get whole device pixels per unit. On the rest a whole pixel
      // is too big a step in size, so draw at double and let the browser scale down.
      const dense = css * dpr >= 4;
      const unit = dense ? Math.round(css * dpr) : Math.ceil(css * dpr) * 2;
      if (dense) css = unit / dpr;
      // Work starts right of any words the robot would otherwise stand in front of.
      const words = document.createRange();
      words.selectNodeContents(line.firstChild!);
      const first = words.getBoundingClientRect();
      const wrapped = first.bottom < box.top + box.height / 2;
      clear = Math.max(name.getBoundingClientRect().right, wrapped ? first.right : 0) - box.left + 6;
      const width = Math.ceil(box.width / css);
      el.width = width * unit;
      el.height = SKY * unit;
      el.style.width = `${width * css}px`;
      el.style.height = `${SKY * css}px`;
      btn.style.width = `${Math.max(40, 20 * css)}px`;
      btn.style.height = `${29 * css}px`;
      // Ping opens over the top of the page on wide screens; talk from beside the head there.
      low = innerWidth > 1023 && box.top + scrollY - 32 * css < 185;
      tip.classList.toggle("side", low);
      tip.style.bottom = `${low ? 14 * css : 31 * css + 5}px`;
      const lo = Math.max(0, clear / css);
      bot.resize({ unit, ground: SKY, lo: width - lo < 44 ? Math.max(0, width - 44) : lo, hi: width });
      bot.draw();
      follow();
    };

    const loop = (now: number) => {
      raf = visible ? requestAnimationFrame(loop) : 0;
      owed += Math.min(120, now - last);
      last = now;
      if (owed < TICK) return;
      while (owed >= TICK) {
        bot.step();
        owed -= TICK;
      }
      bot.draw();
      follow();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && motion;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(host);
    const watch = (e: PointerEvent) => bot.watch((e.clientX - host.getBoundingClientRect().left) / css - bot.x);
    if (motion) addEventListener("pointermove", watch, { passive: true });

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", watch);
      btn.removeEventListener("pointerdown", hear);
      btn.removeEventListener("keydown", hear);
      tip.classList.remove("on");
      engine.current = null;
    };
  }, [motion]);

  return (
    <span className="bot" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <span className="bot-say" ref={bubble} aria-hidden="true" />
      {motion ? (
        <button type="button" ref={button} onClick={() => engine.current?.hit()} aria-label="A small robot works on the headline. Knock it to pieces; it rebuilds itself." data-cur="Break it" />
      ) : (
        <button type="button" ref={button} tabIndex={-1} aria-hidden="true" disabled />
      )}
    </span>
  );
}

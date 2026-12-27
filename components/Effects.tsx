"use client";

import { useEffect, useRef } from "react";

/** Page-wide behaviour: scroll reveals, the label that follows the pointer over [data-cur], and the ring it becomes over the hero. */
export default function Effects() {
  const cur = useRef<HTMLDivElement>(null);

  // The boot screen plays once; drop it so nothing can replay it.
  useEffect(() => {
    const t = setTimeout(() => document.documentElement.classList.remove("boot"), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      // Reaches far above the viewport, so a section jumped over is never left hidden.
      { rootMargin: "99999px 0px -8% 0px" },
    );
    // Project drawings wait until they can be seen whole, then play once.
    const play = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("on");
          play.unobserve(e.target);
        }),
      { rootMargin: "99999px 0px -6% 0px", threshold: 0.9 },
    );
    const scan = (root: ParentNode) => {
      root.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
      root.querySelectorAll(".vz:not(.on)").forEach((el) => play.observe(el));
    };
    scan(document);
    // Client-side navigation swaps the page in; pick up the new elements.
    const mo = new MutationObserver((list) =>
      list.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches(".rv:not(.in)")) io.observe(n);
          scan(n);
        }),
      ),
    );
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      play.disconnect();
      mo.disconnect();
    };
  }, []);

  // Pointing at a card plays its drawing again.
  useEffect(() => {
    let last: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const card = (e.target as Element).closest(".cc, .os, .ex");
      if (card === last) return;
      last = card;
      const moves = card?.querySelector(".vz.on")?.getAnimations({ subtree: true }) ?? [];
      if (moves.every((a) => a.playState === "finished")) moves.forEach((a) => a.play());
    };
    document.addEventListener("pointerover", over, { passive: true });
    return () => document.removeEventListener("pointerover", over);
  }, []);

  useEffect(() => {
    const el = cur.current!;
    const label = el.querySelector("span")!;
    let x = 0;
    let y = 0;
    const ring = (over: Element | null) => {
      const on = !!over?.closest(".hx");
      el.classList.toggle("ring", on);
      el.classList.toggle("hot", on && !!over!.closest("a, button"));
      // The real pointer is hidden only while the ring stands in for it.
      document.documentElement.classList.toggle("ringed", on);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return ring(null);
      x = e.clientX;
      y = e.clientY;
      ring(e.target as Element);
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const text = (e.target as Element).closest?.("[data-cur]")?.getAttribute("data-cur");
      el.classList.toggle("on", !!text);
      if (text && label.textContent !== text) label.textContent = text;
    };
    const off = () => el.classList.remove("on");
    const leave = () => {
      off();
      ring(null);
    };
    // The page moves under a still pointer.
    const scroll = () => {
      off();
      if (el.classList.contains("ring")) ring(document.elementFromPoint(x, y));
    };
    const press = (e: PointerEvent) => el.classList.toggle("down", e.type === "pointerdown");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", press, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", press);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <div className="cur" ref={cur} aria-hidden="true">
      <i />
      <span />
    </div>
  );
}

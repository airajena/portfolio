"use client";

import type { Body } from "matter-js";
import { useEffect, useRef, useState } from "react";
import { COLS, ROWS, glyph, type GlyphName } from "@/lib/glyphs";
import { play, usePrefs } from "@/lib/prefs";

// The hero's physics: a small cluster with one leader. Kill the blue dot and the
// followers lose their springs, fall, pile up, elect a new leader and rebuild.
// Two canvases share one loop: the quiet sky behind the headline, dots in front.

const ORDER: GlyphName[] = ["braces", "semi", "prompt", "smile"];
const GLYPHS = ORDER.map(glyph);
// Every glyph is drawn by the same dots; spare ones double up out of sight.
const COUNT = Math.max(...GLYPHS.map((g) => g.dots.length)) + 1;
const STEP = 1000 / 60;
const GREY = "#b4b8bd";
const BLUE = "#0b57d0";

const captions = {
  boot: "Starting the cluster…",
  up: [`One leader, ${COUNT - 1} followers.`, "New leader. Nothing was lost.", "It keeps coming back.", "Self-healing. Go on, again."],
  down: "Leader lost. The followers are on their own.",
  vote: "Holding an election…",
};

export default function LeaderDots() {
  const { motion } = usePrefs();
  const sky = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const art = useRef<HTMLButtonElement>(null);
  const kill = useRef<() => void>(() => {});
  const [cap, setCap] = useState(captions.boot);
  const [busy, setBusy] = useState(true);
  const [term, setTerm] = useState(1);

  useEffect(() => {
    // Held directly: refs are already empty when a last resize lands on the way out.
    const slot = art.current!;
    const hero = slot.closest<HTMLElement>(".hx")!;
    const bg = sky.current!.getContext("2d")!;
    const fg = front.current!.getContext("2d")!;
    const abort = new AbortController();
    const { signal } = abort;
    let W = 0;
    let H = 0;
    let cell = 16;
    let homes: [number, number][] = [];
    let leadHome: [number, number] = [0, 0];
    let g = 0;
    let raf = 0;
    let timers: number[] = [];

    const place = () => {
      const box = hero.getBoundingClientRect();
      const a = slot.getBoundingClientRect();
      W = box.width;
      H = box.height;
      const dpr = Math.min(2, devicePixelRatio || 1);
      for (const c of [bg.canvas, fg.canvas]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
        c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      cell = Math.min(a.width / COLS, a.height / ROWS);
      const ox = a.left - box.left + (a.width - cell * COLS) / 2;
      const oy = a.top - box.top + (a.height - cell * ROWS) / 2;
      const to = ([x, y]: [number, number]): [number, number] => [ox + (x + 0.5) * cell, oy + (y + 0.5) * cell];
      homes = GLYPHS[g].dots.map(to);
      leadHome = to(GLYPHS[g].lead);
    };

    // ---- sky: orbits around Ping, packets travelling to him
    const packets = Array.from({ length: 46 }, () => ({ a: Math.random() * Math.PI, d: Math.random(), v: 0.0007 + Math.random() * 0.0012, blue: Math.random() < 0.55 }));
    const drawSky = () => {
      bg.clearRect(0, 0, W, H);
      const cx = W / 2;
      const phone = innerWidth <= 860;
      const cy = phone ? H - 36 : 32;
      const dir = phone ? -1 : 1;
      const far = Math.hypot(W / 2, H);
      bg.lineWidth = 1;
      for (let i = 1; i <= 5; i++) {
        bg.strokeStyle = `rgba(26,115,232,${0.17 - i * 0.022})`;
        bg.beginPath();
        bg.ellipse(cx, cy, (W * 0.17) * i, (H * 0.2) * i, 0, 0, Math.PI * 2);
        bg.stroke();
      }
      for (const p of packets) {
        const x = cx + Math.cos(p.a) * p.d * far;
        const y = cy + Math.sin(p.a) * p.d * far * dir;
        const tail = 0.02 + p.d * 0.05;
        const x2 = cx + Math.cos(p.a) * (p.d + tail) * far;
        const y2 = cy + Math.sin(p.a) * (p.d + tail) * far * dir;
        const alpha = Math.min(1, p.d * 3) * Math.min(1, (1 - p.d) * 4) * 0.5;
        const color = p.blue ? "26,115,232" : "95,99,104";
        const line = bg.createLinearGradient(x, y, x2, y2);
        line.addColorStop(0, `rgba(${color},${alpha * 0.55})`);
        line.addColorStop(1, `rgba(${color},0)`);
        bg.strokeStyle = line;
        bg.beginPath();
        bg.moveTo(x, y);
        bg.lineTo(x2, y2);
        bg.stroke();
        bg.fillStyle = `rgba(${color},${alpha})`;
        bg.fillRect(x - 1, y - 1, 2, 2);
        p.d -= p.v;
        if (p.d < 0.04) {
          p.d = 1;
          p.a = Math.random() * Math.PI;
        }
      }
    };

    const dot = (x: number, y: number, r: number, color: string) => {
      fg.fillStyle = color;
      fg.beginPath();
      fg.arc(x, y, r, 0, Math.PI * 2);
      fg.fill();
    };
    const drawStill = () => {
      fg.clearRect(0, 0, W, H);
      homes.forEach(([x, y]) => dot(x, y, cell * 0.3, GREY));
      dot(...leadHome, cell * 0.62, BLUE);
    };

    place();
    if (!motion) {
      drawSky();
      drawStill();
      setCap(captions.up[0]);
      setBusy(true);
      const again = () => {
        place();
        drawSky();
        drawStill();
      };
      addEventListener("resize", again);
      return () => removeEventListener("resize", again);
    }

    void (async () => {
      const { default: M } = await import("matter-js");
      if (signal.aborted) return;
      const engine = M.Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
      let r = cell * 0.3;
      let lead = 0;
      let up = false;
      let leading = true;
      let rounds = 0;
      let pulse = 0;
      let burst: { x: number; y: number; t: number } | null = null;
      const pointer = { x: -999, y: -999 };
      let held: Body | null = null;

      const bodies = Array.from({ length: COUNT }, (_, i) => {
        const a = slot.getBoundingClientRect();
        const x = a.left - hero.getBoundingClientRect().left + Math.random() * a.width;
        return M.Bodies.circle(x, -20 - i * 14 - Math.random() * 40, r * 1.12, { restitution: 0.55, friction: 0.05, frictionAir: 0.006, density: 0.002 });
      });
      M.Composite.add(engine.world, bodies);

      // The headline, the buttons and the ruler are solid ground.
      let solids: Body[] = [];
      const solidify = () => {
        M.Composite.remove(engine.world, solids);
        const box = hero.getBoundingClientRect();
        const T = 200;
        solids = [...hero.querySelectorAll("[data-solid]")].map((el) => {
          const b = el.getBoundingClientRect();
          return M.Bodies.rectangle(b.left - box.left + b.width / 2, b.top - box.top + b.height / 2, b.width, b.height, { isStatic: true, chamfer: { radius: Math.min(12, b.height / 3) } });
        });
        const floor = hero.querySelector("[data-floor]")!.getBoundingClientRect().top - box.top;
        solids.push(
          M.Bodies.rectangle(W / 2, floor + T / 2, W + 2 * T, T, { isStatic: true, friction: 0.4 }),
          M.Bodies.rectangle(-T / 2, H / 2, T, H * 4, { isStatic: true }),
          M.Bodies.rectangle(W + T / 2, H / 2, T, H * 4, { isStatic: true }),
        );
        M.Composite.add(engine.world, solids);
      };
      solidify();

      const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));

      /** Followers find their places. Collisions are off so they can pass each other. */
      const assemble = () => {
        up = true;
        engine.gravity.y = 0;
        bodies.forEach((b) => (b.collisionFilter.mask = 0));
        setBusy(false);
        setCap(captions.up[Math.min(rounds, captions.up.length - 1)]);
        setTerm(rounds + 1);
      };

      const drop = () => {
        up = false;
        engine.gravity.y = 1;
        bodies.forEach((b) => (b.collisionFilter.mask = 0xffffffff));
      };

      kill.current = () => {
        if (!up) return;
        const b = bodies[lead];
        burst = { x: b.position.x, y: b.position.y, t: 0 };
        leading = false;
        setBusy(true);
        setCap(captions.down);
        play("drop");
        drop();
        bodies.forEach((o) => {
          const dx = o.position.x - b.position.x;
          const dy = o.position.y - b.position.y;
          const d = Math.hypot(dx, dy) || 1;
          const f = 9 / (1 + d / 60);
          M.Body.setVelocity(o, { x: (dx / d) * f + (Math.random() - 0.5) * 5, y: (dy / d) * f - 3 - Math.random() * 3 });
        });
        later(1700, () => setCap(captions.vote));
        later(2700, () => {
          rounds++;
          g = (g + 1) % GLYPHS.length;
          place();
          lead = (lead + 1 + Math.floor(Math.random() * (COUNT - 1))) % COUNT;
          leading = true;
          pulse = 0;
          play("elect");
        });
        later(3400, assemble);
      };

      const step = () => {
        if (up) {
          let n = 0;
          bodies.forEach((b, i) => {
            const [hx, hy] = i === lead ? leadHome : homes[n++ % homes.length];
            if (b === held) return;
            const px = b.position.x - pointer.x;
            const py = b.position.y - pointer.y;
            const d = Math.hypot(px, py);
            const push = d < cell * 3.2 && i !== lead ? (1 - d / (cell * 3.2)) * 2.1 : 0;
            const v = b.velocity;
            M.Body.setVelocity(b, {
              x: (v.x + (hx - b.position.x) * 0.022 + (px / (d || 1)) * push) * 0.86,
              y: (v.y + (hy - b.position.y) * 0.022 + (py / (d || 1)) * push) * 0.86,
            });
          });
        }
        if (held) M.Body.setVelocity(held, { x: (pointer.x - held.position.x) * 0.35, y: (pointer.y - held.position.y) * 0.35 });
        M.Engine.update(engine, STEP);
      };

      const draw = () => {
        fg.clearRect(0, 0, W, H);
        bodies.forEach((b, i) => {
          if (i !== lead || !leading) dot(b.position.x, b.position.y, r, GREY);
        });
        if (leading) {
          const { x, y } = bodies[lead].position;
          pulse = (pulse + 1 / 150) % 1;
          for (const p of [pulse, (pulse + 0.5) % 1]) {
            fg.strokeStyle = `rgba(26,115,232,${0.4 * (1 - p)})`;
            fg.lineWidth = 1.5;
            fg.beginPath();
            fg.arc(x, y, cell * (0.62 + p * 1.1), 0, Math.PI * 2);
            fg.stroke();
          }
          dot(x, y, cell * 0.62, BLUE);
        }
        if (burst) {
          burst.t += 1 / 36;
          const k = 1 - (1 - Math.min(1, burst.t)) ** 3;
          fg.strokeStyle = `rgba(217,48,37,${1 - k})`;
          fg.lineWidth = 2.5;
          fg.beginPath();
          fg.arc(burst.x, burst.y, cell * (0.6 + k * 5), 0, Math.PI * 2);
          fg.stroke();
          if (burst.t >= 1) burst = null;
        }
      };

      let last = performance.now();
      let acc = 0;
      let visible = true;
      const loop = (now: number) => {
        raf = visible ? requestAnimationFrame(loop) : 0;
        acc += Math.min(60, now - last);
        last = now;
        if (acc < STEP) return;
        while (acc >= STEP) {
          step();
          acc -= STEP;
        }
        drawSky();
        draw();
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      });
      io.observe(hero);
      signal.addEventListener("abort", () => {
        io.disconnect();
        M.Engine.clear(engine);
      });

      const track = (e: PointerEvent) => {
        const box = hero.getBoundingClientRect();
        pointer.x = e.clientX - box.left;
        pointer.y = e.clientY - box.top;
      };
      hero.addEventListener("pointermove", track, { signal, passive: true });
      hero.addEventListener("pointerleave", () => (pointer.x = pointer.y = -999), { signal });
      // Any dot can be picked up with a mouse and thrown; clicking the leader kills it.
      hero.addEventListener(
        "pointerdown",
        (e) => {
          track(e);
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const near = bodies
            .map((b, i) => ({ b, i, d: Math.hypot(b.position.x - pointer.x, b.position.y - pointer.y) }))
            .sort((a, b) => a.d - b.d)[0];
          if (near.d > cell * 0.8 || (near.i === lead && leading)) return;
          held = near.b;
          e.preventDefault();
        },
        { signal },
      );
      addEventListener("pointerup", () => (held = null), { signal });
      addEventListener("pointercancel", () => (held = null), { signal });

      const measure = () => {
        const old = r;
        place();
        r = cell * 0.3;
        if (r !== old) bodies.forEach((b) => M.Body.scale(b, r / old, r / old));
        solidify();
      };
      const ro = new ResizeObserver(measure);
      ro.observe(hero);
      signal.addEventListener("abort", () => ro.disconnect());

      later(2300, assemble);
    })();

    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      timers = [];
      kill.current = () => {};
    };
  }, [motion]);

  return (
    <>
      <canvas className="hx-sky" ref={sky} aria-hidden="true" />
      <canvas className="hx-dots" ref={front} aria-hidden="true" />
      <div className="q">
        <button className="q-art" ref={art} type="button" tabIndex={-1} aria-hidden="true" data-cur={busy ? undefined : "kill -9"} onClick={() => kill.current()} />
        <p className="q-cap" aria-live="polite">{cap}</p>
        {motion && (
          <button className="q-pill" type="button" data-solid="" onClick={() => kill.current()} aria-disabled={busy}>
            <span className="q-a">Kill the leader</span>
            <span className="q-b" aria-hidden="true">kill -9 leader · term {term}</span>
          </button>
        )}
      </div>
    </>
  );
}

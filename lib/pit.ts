import type { Body, Constraint } from "matter-js";

// Real HTML elements with rigid bodies behind them: the footer name and the
// tech stack. Text stays selectable, crisp and readable by screen readers.

const STEP = 1000 / 60;

export type Pit = { restore: (stagger?: number) => Promise<void>; destroy: () => void };

export async function createPit(
  box: HTMLElement,
  items: HTMLElement[],
  opts: { start: "toss" | "rain"; round?: boolean; signal?: AbortSignal },
): Promise<Pit | null> {
  const { default: M } = await import("matter-js");
  if (opts.signal?.aborted) return null;

  const engine = M.Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.001 } });
  const frame = box.getBoundingClientRect();
  const { width: W, height: H } = frame;
  const homes = new Map<HTMLElement, { x: number; y: number; body: Body }>();

  items.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const x = r.left - frame.left + r.width / 2;
    const y = r.top - frame.top + r.height / 2;
    const rain = opts.start === "rain";
    const sx = rain ? r.width / 2 + 8 + Math.random() * Math.max(1, W - r.width - 16) : x;
    const sy = rain ? -40 - i * 20 : y;
    const body = M.Bodies.rectangle(sx, sy, r.width, r.height * (opts.round ? 1 : 0.8), {
      restitution: 0.35,
      friction: 0.35,
      frictionAir: 0.008,
      chamfer: opts.round ? { radius: r.height / 2 - 1 } : undefined,
    });
    if (rain) {
      M.Body.setAngle(body, (Math.random() - 0.5) * 0.8);
      M.Body.setVelocity(body, { x: 0, y: 7 });
    } else {
      M.Body.setVelocity(body, { x: (Math.random() - 0.5) * 9, y: -6 - Math.random() * 8 });
      M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.22);
    }
    homes.set(el, { x, y, body });
  });

  const wall = { isStatic: true, friction: 0.6 };
  const T = 200;
  M.Composite.add(engine.world, [
    ...[...homes.values()].map((h) => h.body),
    M.Bodies.rectangle(W / 2, H + T / 2, W + 2 * T, T, wall),
    M.Bodies.rectangle(-T / 2, H / 2 - 1000, T, H + 4000, wall),
    M.Bodies.rectangle(W + T / 2, H / 2 - 1000, T, H + 4000, wall),
  ]);

  let raf = 0;
  let last = performance.now();
  let acc = 0;
  let visible = true;
  const loop = (now: number) => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    acc += Math.min(60, now - last);
    last = now;
    while (acc >= STEP) {
      M.Engine.update(engine, STEP);
      acc -= STEP;
    }
    homes.forEach(({ x, y, body }, el) => {
      el.style.transform = `translate(${body.position.x - x}px, ${body.position.y - y}px) rotate(${body.angle}rad)`;
    });
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  });
  io.observe(box);

  // Pick one up and throw it.
  let grip: Constraint | null = null;
  const at = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-body]");
    const home = el && homes.get(el);
    if (!home) return;
    const p = at(e);
    el.setPointerCapture(e.pointerId);
    const { body } = home;
    // Hold it where it was grabbed, so it swings from that corner.
    const pointB = { x: p.x - body.position.x, y: p.y - body.position.y };
    grip = M.Constraint.create({ pointA: p, bodyB: body, pointB, length: 0, stiffness: 0.12, damping: 0.1 });
    M.Composite.add(engine.world, grip);
  };
  const move = (e: PointerEvent) => {
    if (grip) grip.pointA = at(e);
  };
  const up = () => {
    if (grip) M.Composite.remove(engine.world, grip);
    grip = null;
  };
  box.addEventListener("pointerdown", down);
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);

  const destroy = () => {
    visible = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    box.removeEventListener("pointerdown", down);
    box.removeEventListener("pointermove", move);
    box.removeEventListener("pointerup", up);
    box.removeEventListener("pointercancel", up);
    M.Engine.clear(engine);
  };

  return {
    destroy: () => {
      destroy();
      items.forEach((el) => (el.style.transform = ""));
    },
    restore: async (stagger = 35) => {
      destroy();
      await Promise.all(
        items.map((el, i) => {
          const from = el.style.transform;
          el.style.transform = "";
          return el.animate([{ transform: from }, { transform: "none" }], { duration: 700, delay: i * stagger, easing: "cubic-bezier(.34,1.3,.64,1)", fill: "backwards" }).finished;
        }),
      );
    },
  };
}

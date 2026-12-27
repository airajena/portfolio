// The robot on the headline. Everything is drawn on a small grid of square
// "units", so it moves like an old game sprite. Scenes are generators: every
// `yield` is one tick, and a click can swap the running scene at any point.
//
// x runs along the headline box in units; y is height, 0 on the box, negative up.

export const TICK = 1000 / 30;

type Scene = Generator<void, void, void>;
type Point = [x: number, y: number];
type Sprite = { rows: string[]; px: number; py: number };
type Face = "open" | "happy" | "blink" | "dead" | "alert" | "sleep" | "code" | "mask" | "3" | "2" | "1";
type Bit = { x: number; y: number; vx: number; vy: number; g: number; life: number; age: number; c: string; size: number; glyph?: string[] };
type Part = { s: Sprite; x: number; y: number; vx: number; vy: number; a: number; va: number };

const INK = "#1f1f1f";
const GLOW = "#f4f8ff";
const color: Record<string, string> = {
  b: "#0b57d0", l: "#5b9bff", d: "#083a8c", k: INK, s: "#9aa0a6", t: "#5f6368", w: "#e8f0fe",
  y: "#fbbc04", o: "#f9ab00", n: "#8a5a2b", R: "#d93025", r: "#a8231a", G: "#34a853", W: "#ffffff", S: "#d5dae1", v: "#17181b", c: GLOW,
};

const sprite = (rows: string[], px: number, py: number): Sprite => ({ rows, px, py });

// White shell, thin ink outline, dark visor, one blue light.
const HEAD = sprite(
  [
    "...kkkkkkkkkk...",
    ".kkWWWWWWWWWWkk.",
    ".kWWWWWWWWWWWSk.",
    "kWWvvvvvvvvvvWSk",
    "kWvvvvvvvvvvvvSk",
    "kWvvvvvvvvvvvvSk",
    "kWvvvvvvvvvvvvSk",
    "kWWvvvvvvvvvvWSk",
    ".kWSSSSSSSSSSSk.",
    "..kkkkkkkkkkkk..",
  ], 8, 10);
const BODY = sprite(["..kkkkkk..", ".kWWWWWWk.", "kWWWWWWWSk", "kWWWbbWWSk", "kWWWbbWWSk", "kWWWWWWWSk", ".kSSSSSSk.", "..kkkkkk.."], 5, 8);
const LEG = sprite([".kk.", ".kk.", "kWWk", "kkkk"], 2, 4);
const ANTENNA = sprite([".bb.", "blbb", "bbbb", ".bb.", ".kk.", ".kk."], 2, 6);
const HAND = sprite([".kk.", "kWWk", "kWSk", ".kk."], 2, 2);
const ARM = sprite(["...k", "..k.", "..k.", ".kk.", "kWWk", "kWSk", ".kk."], 3, 1);
const ARM_R = sprite(ARM.rows.map((r) => [...r].reverse().join("")), 1, 1);
const HAMMER = sprite(["sssssst", "ttttttt", "..nn...", "..nn...", "..nn...", "..nn...", "..nn..."], 3, 6);
const TORCH = sprite(["yyyyss.", "yyyysss", ".kk...."], 1, 1);
const RACK = sprite(["kkkkkkkkkkkk", "kttttttttttk", "ktkkkkkttttk", "kttttttttttk", "ktkkkkkttttk", "kttttttttttk", "kkkkkkkkkkkk"], 6, 7);
const LAPTOP = sprite([".kkkkkkkkkk.", ".kSSSSSSSSk.", ".kSSSbbSSSk.", ".kSSSbbSSSk.", ".kSSSSSSSSk.", "kkkkkkkkkkkk"], 6, 6);
const ROCKET = sprite(["...R...", "..RRr..", ".tRRrt.", ".tWWst.", ".tWbst.", ".tbcbt.", ".tWbst.", ".tWWst.", ".tWWst.", "RtWWstr", "Rtttttr", "R..k..r"], 3, 12);
const BUG = [
  sprite(["..RRRR...", ".RRkRRkk.", "RRRRRkkWk", "rrrrrrkk.", ".k..k.k.."], 4.5, 5),
  sprite(["..RRRR...", ".RRkRRkk.", "RRRRRkkWk", "rrrrrrkk.", "k..k...k."], 4.5, 5),
];
const DIGIT: Record<string, string[]> = { "3": ["ccc", "..c", ".cc", "..c", "ccc"], "2": ["ccc", "..c", "ccc", "c..", "ccc"], "1": [".c.", "cc.", ".c.", ".c.", "ccc"] };
const SIGNS = [["b.b", ".b.", "b.b"], [".bb", "b..", ".bb"], ["bb.", "..b", "bb."], ["bbb", "...", "bbb"]];
const TICKMARK = ["....G", "...GG", "G.GG.", "GGG..", ".G..."];
const ZED = ["tttt", "..t.", ".t..", "tttt"];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export type Bot = ReturnType<typeof createBot>;

export function createBot(ctx: CanvasRenderingContext2D, hooks: { say: (text: string) => void; sound: (kind: "tick" | "squash" | "elect") => void }) {
  let k = 3; // device pixels per unit
  let ground = 46; // units above the box
  let lo = 0;
  let hi = 100;
  let tick = 0;
  let mute = 0; // ticks left on the speech bubble

  // the robot
  let x = 20;
  let lift = 0;
  let crouch = 0;
  let stride = 0;
  let walking = false;
  let face: Face = "open";
  let look = 0;
  let gaze: Point = [0, 0];
  let bulb = "y";
  let whole = true;
  let toward = 1; // which side the current work is on
  const rest = (side: number): Point => [side * 8, -5];
  let left = rest(-1);
  let right = rest(1);
  let tool: { s: Sprite; a: number; side: number } | null = null;

  // the world around it
  let bits: Bit[] = [];
  let parts: Part[] = [];
  let back: (() => void) | null = null;
  let front: (() => void) | null = null;

  /* ---------- drawing ---------- */

  const box = (bx: number, by: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(bx * k), Math.round((by + ground) * k), Math.round(w * k), Math.round(h * k));
  };

  /** Draws a sprite with its pivot at (sx, sy). Rotation stays on the pixel grid. */
  const stamp = (s: Sprite, sx: number, sy: number, a = 0, flip = 1) => {
    const ox = Math.round(sx * k);
    const oy = Math.round((sy + ground) * k);
    const cell = (cx: number, cy: number, ch: string | undefined) => {
      if (!ch || ch === ".") return;
      ctx.fillStyle = color[ch];
      ctx.fillRect(ox + cx * k, oy + cy * k, k, k);
    };
    const w = s.rows[0].length;
    const h = s.rows.length;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const R = Math.ceil(Math.hypot(Math.max(s.px, w - s.px), Math.max(s.py, h - s.py)));
    for (let j = -R; j < R; j++)
      for (let i = -R; i < R; i++) {
        const u = i + 0.5;
        const v = j + 0.5;
        const col = Math.floor((u * cos + v * sin) * flip + s.px);
        const row = Math.floor(-u * sin + v * cos + s.py);
        if (col >= 0 && row >= 0 && col < w && row < h) cell(i, j, s.rows[row][col]);
      }
  };

  const drawFace = (fx: number, fy: number) => {
    // the visor is 12 by 5, its corner at (fx, fy)
    const eye = (ex: number, rows: string[]) => rows.forEach((r, j) => [...r].forEach((c, i) => c === "#" && box(fx + ex + i, fy + 1 + j, 1, 1, GLOW)));
    const both = (rows: string[], dx = 0) => {
      eye(2 + dx, rows);
      eye(7 + dx, rows);
    };
    const lx = clamp(Math.round(look || gaze[0]), -1, 1) * 1.5;
    switch (face) {
      case "open": {
        if (tick % 110 > 105) both(["", "", "###"]);
        else {
          eye(3 + lx, ["##", "##", "##"]);
          eye(7 + lx, ["##", "##", "##"]);
        }
        break;
      }
      case "happy": both([".#.", "#.#"]); break;
      case "blink": case "sleep": both(["", "", "###"]); break;
      case "dead": both(["#.#", ".#.", "#.#"]); break;
      case "alert": both(["###", "###", "###"]); break;
      case "code":
        for (let j = 0; j < 4; j++) {
          const n = (j + (tick >> 3)) % 7;
          box(fx + 1 + (n % 3), fy + 0.5 + j, 2 + ((n * 5) % 6), 0.6, n % 3 ? "#8ab4f8" : "#81c995");
        }
        break;
      case "mask": box(fx - 1, fy - 1, 14, 7, "#5f6368"); box(fx - 1, fy - 1, 14, 1, "#9aa0a6"); box(fx + 2, fy + 1, 8, 2, tick % 4 < 2 ? "#fff3c4" : "#fbbc04"); break;
      default: DIGIT[face].forEach((r, j) => [...r].forEach((c, i) => c === "c" && box(fx + 4.5 + i, fy + j, 1, 1, GLOW)));
    }
  };

  const drawArm = (side: number, [hx, hy]: Point, top: number) => {
    const a: Point = [side * 4.5 - 0.5, top + 2];
    const e: Point = [(a[0] + hx) / 2 + side, (a[1] + hy) / 2 + 1];
    for (const [p, q] of [[a, e], [e, [hx, hy] as Point]]) {
      const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.5));
      for (let i = 0; i <= n; i++) box(x + Math.round(mix(p[0], q[0], i / n)), Math.round(mix(p[1], q[1], i / n)) - lift, 1, 1, INK);
    }
    stamp(HAND, x + Math.round(hx), Math.round(hy) + 1 - lift);
  };

  const drawBot = () => {
    const bob = walking && Math.floor(stride) % 2 ? 1 : 0;
    const drop = crouch - bob;
    const base = -4 + drop - lift;
    const foot = (n: number) => (walking && Math.floor(stride) % 4 === n ? 1 : 0);
    if (crouch < 3) {
      stamp(LEG, x - 3, -foot(0) - lift);
      stamp(LEG, x + 3, -foot(2) - lift);
    } else {
      // sitting: feet out in front
      box(x - 7, -2 - lift, 5, 2, INK);
      box(x + 2, -2 - lift, 5, 2, INK);
    }
    stamp(BODY, x, base);
    const glow = { y: tick % 60 < 8 ? "#5b9bff" : color.b, off: "#9aa0a6", G: color.G, R: tick % 10 < 5 ? color.R : "#ff6b5e" }[bulb]!;
    box(x - 1, base - 5, 2, 2, glow);
    box(x - 2, base - 9, 4, 1, INK);
    const top = base - 9;
    stamp(ANTENNA, x, top - 9);
    box(x - 1, top - 15, 2, 4, glow);
    box(x - 2, top - 14, 4, 2, glow);
    if (bulb !== "off") box(x - 1, top - 14, 1, 1, "#fff");
    stamp(HEAD, x, top);
    drawFace(Math.round(x * k) / k - 6, top - 7);
    if (tool) {
      const [hx, hy] = tool.side < 0 ? left : right;
      stamp(tool.s, x + hx, hy - lift, tool.a * tool.side, tool.side);
    }
    drawArm(-1, left, base - 8);
    drawArm(1, right, base - 8);
  };

  const draw = () => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    back?.();
    if (whole) drawBot();
    parts.forEach((p) => stamp(p.s, p.x, p.y, p.a));
    front?.();
    bits.forEach((b) => {
      if (b.glyph) b.glyph.forEach((r, j) => [...r].forEach((c, i) => c !== "." && box(b.x + i, b.y + j, 1, 1, color[c])));
      else box(b.x, b.y, b.size, b.size, b.c);
    });
  };

  /* ---------- small moves ---------- */

  const say = (text: string, secs = 1.7) => {
    hooks.say(text);
    mute = secs * 30;
  };
  const spray = (n: number, sx: number, sy: number, colors: string[], power = 1, dir = 0) => {
    for (let i = 0; i < n; i++)
      bits.push({ x: sx, y: sy, vx: (rnd(-1, 1) + dir) * 0.8 * power, vy: rnd(-1.5, -0.3) * power, g: 0.12, life: rnd(10, 22), age: 0, c: pick(colors), size: Math.random() < 0.3 ? 2 : 1 });
  };
  const dust = (sx: number) => {
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) bits.push({ x: sx + d * 3, y: -1 - i * 0.6, vx: d * rnd(0.3, 0.9), vy: rnd(-0.25, 0), g: 0, life: rnd(8, 15), age: 0, c: "#c4c7c5", size: 1 + (i % 2) });
  };
  const float = (glyph: string[], sx: number, sy: number) => bits.push({ x: sx, y: sy, vx: rnd(-0.08, 0.08), vy: -0.28, g: 0, life: 42, age: 0, c: "", size: 1, glyph });

  function* wait(n: number): Scene {
    for (let i = 0; i < n; i++) yield;
  }
  function* tween(n: number, f: (t: number) => void): Scene {
    for (let i = 1; i <= n; i++) {
      f(i / n);
      yield;
    }
  }
  function* reach(n: number, side: number, to: Point): Scene {
    const from = side < 0 ? left : right;
    yield* tween(n, (t) => {
      const p: Point = [mix(from[0], to[0], ease(t)), mix(from[1], to[1], ease(t))];
      if (side < 0) left = p;
      else right = p;
    });
  }
  function* hop(height = 4): Scene {
    yield* tween(9, (t) => (lift = Math.sin(t * Math.PI) * height));
    lift = 0;
  }
  function* walkTo(to: number): Scene {
    const from = x;
    const dist = Math.abs(to - from);
    if (dist < 1) return;
    walking = true;
    look = Math.sign(to - from);
    const n = Math.ceil(dist / 0.9);
    for (let i = 1; i <= n; i++) {
      x = mix(from, to, i / n);
      stride += 0.27;
      if (!tool) {
        const s = Math.sin(stride * Math.PI * 0.5) * 2;
        left = [-8 + s, -5];
        right = [8 + s, -5];
      }
      yield;
    }
    walking = false;
    look = 0;
    left = rest(-1);
    right = rest(1);
  }
  function* cheer(text: string): Scene {
    face = "happy";
    bulb = "G";
    say(text);
    left = [-9, -16];
    right = [9, -16];
    yield* hop(4);
    yield* hop(3);
    yield* wait(22);
    bulb = "y";
    face = "open";
    left = rest(-1);
    right = rest(1);
  }

  /** Finds somewhere to stand with the work `gap` to one side and `room` past it. */
  const site = (gap: number, room: number) => {
    const fits = (d: number) => (d > 0 ? [lo + 9, hi - gap - room] : [lo + gap + room, hi - 9]);
    const sides = [1, -1].filter((d) => fits(d)[1] >= fits(d)[0]);
    const d = sides.length ? pick(sides) : 1;
    toward = d;
    const [a, b] = fits(d);
    const at = sides.length ? rnd(a, b) : lo + 9;
    return { d, at, work: at + d * gap };
  };
  const hold = (side: number, p: Point) => {
    if (side < 0) left = [-p[0], p[1]];
    else right = p;
  };

  /* ---------- scenes ---------- */

  function* coding(): Scene {
    yield* walkTo(rnd(lo + 9, hi - 9));
    yield* tween(5, (t) => (crouch = 3 * t));
    front = () => stamp(LAPTOP, x, 0);
    face = "code";
    for (let i = 0; i < 120; i++) {
      left = [-6, -4 - (i % 6 < 3 ? 1 : 0)];
      right = [6, -4 - (i % 6 < 3 ? 0 : 1)];
      if (i % 13 === 0) float(pick(SIGNS), x + (i % 2 ? rnd(10, 13) : rnd(-15, -12)), -9);
      yield;
    }
    float(TICKMARK, x - 2, -28);
    front = null;
    yield* tween(5, (t) => (crouch = 3 - 3 * t));
    crouch = 0;
    yield* cheer("It compiles.");
  }

  /** Builds a server rack, watches it go green, then watches it go down. */
  function* racks(): Scene {
    const { d, at, work } = site(17, 8);
    yield* walkTo(at);
    look = d;
    const rack: Point[] = [];
    let held: Point | null = null;
    let alarm = false;
    let sway = 0;
    const drawRack = (p: Point, i: number) => {
      stamp(RACK, p[0], p[1]);
      for (const row of [0, 1]) box(p[0] + 2 + ((tick >> 3) + row + i) % 3, p[1] - 5 + row * 2, 1, 1, alarm ? (tick % 8 < 4 ? "#ff6b5e" : "#5c1a15") : "#5fe08a");
    };
    back = () => rack.forEach((p, i) => drawRack([p[0] + sway * i, p[1]], i));
    front = () => held && drawRack(held, 3);
    for (let i = 0; i < 3; i++) {
      spray(5, at, -30, ["#a8c7fa", "#fff"], 0.5);
      held = [at, -29];
      left = [-5, -28];
      right = [5, -28];
      yield* wait(7);
      const from = held;
      const to: Point = [work, -7 * i];
      yield* tween(11, (t) => {
        held = [mix(from[0], to[0], ease(t)), mix(from[1], to[1], t * t) - Math.sin(t * Math.PI) * 3];
        const hx = clamp((held[0] - x) * 0.8, -13, 13);
        hold(d, [Math.abs(hx) + 1, clamp(held[1] - 1, -26, -6)]);
        hold(-d, [Math.max(-4, 6 - Math.abs(hx)), clamp(held[1] - 1, -24, -6)]);
      });
      rack.push(to);
      held = null;
      dust(work);
      hooks.sound("tick");
      left = rest(-1);
      right = rest(1);
      yield* wait(5);
    }
    yield* cheer("It scales.");
    look = d;
    yield* wait(14);
    alarm = true;
    face = "alert";
    bulb = "R";
    say("Prod is down.");
    left = [-9, -14];
    right = [9, -14];
    yield* tween(34, (t) => (sway = Math.sin(t * 22) * t * 1.6));
    hooks.sound("squash");
    parts = rack.map((p, i) => ({ s: RACK, x: p[0], y: p[1], vx: d * rnd(0.1, 0.3 + i * 0.25), vy: rnd(-1.1, -0.2), a: 0, va: d * rnd(0.03, 0.12) }));
    back = front = null;
    face = "dead";
    spray(16, work, -10, ["#fbbc04", "#d93025", "#5f6368"], 1.1);
    yield* wait(44);
    parts.forEach((p) => spray(7, p.x, -4, ["#5f6368", "#c4c7c5", INK], 0.7));
    parts = [];
    face = "blink";
    left = [-4, -15]; // hides its face for a moment
    right = [4, -15];
    yield* wait(26);
    bulb = "y";
    face = "open";
  }

  function* hammering(): Scene {
    const { d, at, work } = site(16, 5);
    yield* walkTo(at);
    look = d;
    tool = { s: HAMMER, a: -0.5, side: d };
    let nail = 8;
    back = () => {
      box(work - 0.5, -nail, 1, nail, "#80868b");
      box(work - 1.5, -nail - 1, 3, 1, "#5f6368");
    };
    hold(d, [9, -9]);
    yield* wait(10);
    for (let i = 0; i < 5; i++) {
      const side = d;
      yield* tween(9, (t) => {
        hold(side, [8, mix(-nail - 2, -17, ease(t))]);
        tool!.a = mix(1.4, -0.7, ease(t));
      });
      yield* wait(2);
      yield* tween(3, (t) => {
        hold(side, [10, mix(-17, -nail - 1, t)]);
        tool!.a = mix(-0.7, 1.55, t);
      });
      nail = Math.max(0, nail - 1.6);
      hooks.sound("tick");
      spray(7, work, -nail - 1, ["#fbbc04", "#fff3c4", "#f9ab00"], 0.9);
      face = i % 2 ? "open" : "blink";
      yield* wait(4);
    }
    back = null;
    tool = null;
    yield* cheer("Nailed it.");
  }

  function* welding(): Scene {
    const { d, at, work } = site(19, 7);
    yield* walkTo(at);
    look = d;
    let seam = 0;
    let hot = false;
    back = () => {
      box(work - 7, -9, 6, 9, "#80868b");
      box(work + 1, -9, 6, 9, "#9aa0a6");
      box(work - 7, -9, 6, 1, "#c4c7c5");
      box(work + 1, -9, 6, 1, "#dadce0");
      box(work - 1, -9, 2, 9, INK);
      for (const [bx, by] of [[-6, -7], [4, -7], [-6, -3], [4, -3]]) box(work + bx, by, 1, 1, "#5f6368");
      const n = Math.round(seam * 9);
      box(work - 1, -n, 2, n, hot ? "#ff8a3c" : "#c4c7c5");
      if (hot) box(work - 1, -n, 2, 2, "#fff3c4");
    };
    tool = { s: TORCH, a: 0, side: d };
    hold(d, [9, -5]);
    yield* wait(8);
    face = "mask";
    yield* wait(10);
    hot = true;
    front = () => {
      const from = x + d * 15;
      const y = -5 - seam * 3;
      const reachTo = Math.abs(work - from) - 1;
      for (let i = 0; i < reachTo; i++) box(from + d * i, y + (Math.random() < 0.3 ? 1 : 0), 1, i < 2 ? 2 : 1, i < 1 ? "#fff" : "#7cc7ff");
    };
    yield* tween(86, (t) => {
      seam = t;
      hold(d, [9 + (tick % 4 < 2 ? 0 : 0.6), -4 - t * 3]);
      if (tick % 2) spray(2, work - d, -2 - t * 7, ["#fff3c4", "#fbbc04", "#ff8a3c"], 0.9, -d * 0.7);
    });
    front = null;
    yield* wait(8);
    face = "open";
    hot = false;
    tool = null;
    yield* cheer("Holds under load.");
    back = null;
    spray(10, work, -5, ["#9aa0a6", "#c4c7c5"], 0.6);
  }

  function* debugging(): Scene {
    const { d, at, work } = site(17, 6);
    yield* walkTo(at);
    look = d;
    let bug = d > 0 ? hi + 6 : lo - 6;
    let flat = false;
    back = () => {
      if (flat) box(work - 5, -1, 10, 1, "#d93025");
      else stamp(BUG[(tick >> 2) % 2], bug, 0, 0, -d);
    };
    const far = bug;
    const n = Math.max(16, Math.ceil(Math.abs(far - work) / 0.75));
    let seen = false;
    for (let i = 1; i <= n; i++) {
      bug = mix(far, work, i / n);
      if (!seen && i > n * 0.4) {
        seen = true;
        face = "alert";
        bulb = "R";
        tool = { s: HAMMER, a: -0.6, side: d };
        hold(d, [8, -17]);
      }
      yield;
    }
    yield* tween(3, (t) => {
      hold(d, [10, mix(-17, -4, t)]);
      tool!.a = mix(-0.6, 1.6, t);
    });
    flat = true;
    hooks.sound("squash");
    spray(12, work, -2, ["#d93025", "#a8231a", INK], 0.9);
    dust(work);
    float(TICKMARK, work - 2, -8);
    yield* wait(14);
    tool = null;
    yield* cheer(pick(["Fixed.", "Regression.", "Works on my machine.", "Not a feature.", "Closed as duplicate."]));
    back = null;
  }

  function* launching(): Scene {
    const { d, at, work } = site(20, 6);
    yield* walkTo(at);
    look = d;
    let up = 0;
    let lit = false;
    spray(8, work, -8, ["#a8c7fa", "#fff"], 0.7);
    back = () => {
      const shake = lit && up < 2 ? (tick % 2 ? 0.4 : -0.4) : 0;
      if (up < 80) stamp(ROCKET, work + shake, -up - 1);
      if (lit && up < 80) {
        const h = tick % 2 ? 5 : 3;
        box(work - 1, -up - 1, 3, h, "#fbbc04");
        box(work, -up - 1, 1, h + 1, "#d93025");
      }
    };
    front = () => {
      const [hx, hy] = d > 0 ? right : left;
      box(x + hx - 2, hy - 4, 4, 3, INK);
      box(x + hx - 1, hy - 5, 2, 1, tick % 10 < 5 ? "#ff6b5e" : "#d93025");
    };
    hold(d, [9, -10]);
    yield* wait(14);
    for (const n of ["3", "2", "1"] as const) {
      face = n;
      hooks.sound("tick");
      yield* wait(17);
    }
    face = "alert";
    lit = true;
    hold(-d, [2, -12]);
    const smoke = () => bits.push({ x: work + rnd(-3, 2), y: Math.min(-1, -up), vx: rnd(-1, 1), vy: rnd(-0.1, 0.15), g: 0, life: rnd(12, 26), age: 0, c: pick(["#dadce0", "#c4c7c5", "#e8eaed"]), size: 2 });
    for (let i = 0; i < 12; i++) {
      smoke();
      yield;
    }
    hooks.sound("elect");
    say("Shipped.");
    for (let v = 0; up < 80; v += 0.09) {
      up += v;
      if (up < 34) smoke();
      yield;
    }
    back = front = null;
    yield* cheer("Shipped.");
  }

  function* napping(): Scene {
    yield* walkTo(rnd(lo + 9, hi - 9));
    left = [-7, -3];
    right = [7, -3];
    yield* tween(8, (t) => (crouch = 3 * t));
    face = "sleep";
    bulb = "off";
    for (let i = 0; i < 130; i++) {
      crouch = 3 + (i % 50 < 25 ? 0 : 0.99);
      if (i % 32 === 8) float(ZED, x + 8, -22);
      yield;
    }
    face = "alert";
    bulb = "R";
    crouch = 0;
    say("Pager!");
    yield* hop(6);
    yield* wait(14);
    bulb = "y";
    face = "open";
    left = rest(-1);
    right = rest(1);
  }

  /** Clicked: falls to pieces, then puts itself back together, feet first. */
  function* breaking(): Scene {
    const home = (): Omit<Part, "vx" | "vy" | "va">[] => [
      { s: LEG, x: x - 3, y: 0, a: 0 },
      { s: LEG, x: x + 3, y: 0, a: 0 },
      { s: BODY, x, y: -4, a: 0 },
      { s: ARM, x: x - 5, y: -10, a: 0 },
      { s: ARM_R, x: x + 4, y: -10, a: 0 },
      { s: HEAD, x, y: -13, a: 0 },
      { s: ANTENNA, x, y: -22, a: 0 },
    ];
    // Pivots sit at the foot of each part; spin about the middle instead.
    const centred = (p: ReturnType<typeof home>[number]): Part => {
      const w = p.s.rows[0].length;
      const h = p.s.rows.length;
      return { s: sprite(p.s.rows, w / 2, h / 2), x: p.x + w / 2 - p.s.px, y: p.y + h / 2 - p.s.py, a: 0, vx: 0, vy: 0, va: 0 };
    };
    const homes = home().map(centred);
    whole = false;
    parts = homes.map((h, i) => ({ ...h, vx: rnd(-1.1, 1.1), vy: -1.1 - i * 0.28, va: rnd(-0.3, 0.3) }));
    hooks.sound("squash");
    spray(18, x, -12, ["#fbbc04", "#fff3c4", "#5b9bff", "#9aa0a6"], 1.4);
    say(pick(["Segfault.", "kill -9? Rude.", "Core dumped.", "It was fine in staging.", "Have you tried turning me off?"]), 2);
    yield* wait(52);
    const scattered = parts.map((p) => ({ ...p }));
    parts.forEach((p) => (p.vx = p.vy = p.va = 0));
    const settled = new Set<Part>();
    assembling = settled;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      settled.add(p);
      const turns = Math.round(scattered[i].a / (2 * Math.PI)) * 2 * Math.PI;
      yield* tween(i < 2 ? 5 : 9, (t) => {
        const e = ease(t);
        p.x = mix(scattered[i].x, homes[i].x, e);
        p.y = mix(scattered[i].y, homes[i].y, e) - Math.sin(t * Math.PI) * 7;
        p.a = mix(scattered[i].a, turns, e);
      });
      hooks.sound("tick");
      spray(4, homes[i].x, homes[i].y, ["#fbbc04", "#fff"], 0.5);
      yield* wait(2);
    }
    assembling = null;
    parts = [];
    whole = true;
    hooks.sound("elect");
    yield* cheer("Rebooted.");
  }

  let assembling: Set<Part> | null = null;

  /* ---------- running ---------- */

  const scenes = { racks, debugging, coding, launching, hammering, welding, napping };
  type Name = keyof typeof scenes;
  const order = Object.keys(scenes) as Name[];
  let next = 0;
  let scene: Scene | null = null;
  let pause = 24;

  const reset = () => {
    lift = crouch = look = 0;
    walking = false;
    whole = true;
    face = "open";
    bulb = "y";
    tool = back = front = null;
    assembling = null;
    parts = [];
    left = rest(-1);
    right = rest(1);
  };

  const step = () => {
    tick++;
    if (mute > 0 && --mute <= 0) hooks.say("");
    if (scene) {
      if (scene.next().done) {
        reset();
        scene = null;
        pause = 26;
      }
    } else if (--pause <= 0) scene = scenes[order[next++ % order.length]]();

    bits = bits.filter((b) => ++b.age < b.life);
    bits.forEach((b) => {
      b.vy += b.g;
      b.x += b.vx;
      b.y += b.vy;
      if (b.g && b.y > -1) {
        b.y = -1;
        b.vy *= -0.4;
        b.vx *= 0.6;
      }
    });
    parts.forEach((p) => {
      if (assembling) return;
      p.vy += 0.14;
      p.x = clamp(p.x + p.vx, lo + 4, hi - 9); // the canvas ends at hi
      p.y += p.vy;
      p.a += p.va;
      const w = p.s.rows[0].length / 2;
      const below = p.s.rows.length - p.s.py;
      // How far the tilted part reaches under its pivot.
      const depth = Math.abs(Math.sin(p.a)) * w + Math.abs(Math.cos(p.a)) * below;
      if (p.y + depth > 0) {
        p.y = -depth;
        p.vy *= -0.38;
        p.vx *= 0.7;
        const flat = Math.round(p.a / (Math.PI / 2)) * (Math.PI / 2);
        p.va = p.va * 0.4 + (flat - p.a) * 0.12;
      }
    });
  };

  return {
    step,
    draw,
    scenes: order,
    get x() {
      return x;
    },
    get toward() {
      return toward;
    },
    /** Play one scene now. */
    run: (name: Name) => {
      reset();
      scene = scenes[name]();
    },
    /** Knock it to pieces. Ignored while it is already in pieces. */
    hit: () => {
      if (!whole) return false;
      const at = x;
      reset();
      x = at;
      scene = breaking();
      return true;
    },
    /** Where the pointer is, from the robot: -1, 0 or 1 each way. */
    watch: (dx: number) => (gaze = [Math.abs(dx) < 8 ? 0 : Math.sign(dx), 0]),
    say,
    resize: (s: { unit: number; ground: number; lo: number; hi: number }) => {
      const first = hi === 100 && lo === 0;
      ({ ground, lo, hi } = s);
      k = s.unit;
      x = first ? lo + (hi - lo) * 0.45 : clamp(x, lo + 9, hi - 9);
      // Positions inside a running scene belong to the old width.
      if (!first && scene) {
        reset();
        scene = null;
        pause = 20;
      }
    },
  };
}

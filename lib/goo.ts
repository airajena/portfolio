// The sticky button. A glossy black pill reaches for the pointer when it comes
// close, takes hold of the hand, stretches as you pull away, then snaps back.
//
// One WebGL context draws every pill and copies the frame onto each button's own
// canvas, so any number of buttons costs one context. A button at rest keeps its
// last frame and runs nothing.

const SENSE = 100; // px from the pill where strands start to feel for the hand
const REACH = 52; // ...where they take hold
const RELEASE = 125; // ...where they let go
const STEP = 1000 / 120; // physics step, so it moves the same on any display
const MAX = 64; // capsules the shader can blend

type Pt = [number, number];
type Pill = { x: number; y: number; hx: number; hy: number };
type Rope = { grip: number; slot: number; length: number; phase: number; at: Pt[]; was: Pt[] };
type Spike = { angle: number; from: number; length: number };
export type GooSound = "grab" | "snap";

const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

// A smooth union of the pill and every strand. Each distance carries its own
// gradient (the blend mixes both the same way), which gives clean normals to light.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 size; uniform float scale; uniform vec4 pill; uniform vec4 seg[${MAX}]; uniform vec3 rad[${MAX}]; uniform int count;
out vec4 color;
vec3 capsule(vec2 p, vec4 s, vec2 r) {
  vec2 pa = p - s.xy, ba = s.zw - s.xy;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.);
  vec2 q = pa - ba * h; float l = max(length(q), 1e-4);
  return vec3(l - mix(r.x, r.y, h), q / l);
}
vec3 blend(vec3 a, vec3 b) {
  float h = clamp(.5 + .5 * (b.x - a.x) / 4., 0., 1.);
  return mix(b, a, h) - vec3(4. * h * (1. - h), 0., 0.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / scale;
  vec3 d = capsule(p, vec4(pill.x - pill.z + pill.w, pill.y, pill.x + pill.z - pill.w, pill.y), pill.ww);
  // Links of one strand just join; blending them too would leave a knot at each joint.
  vec3 strand = vec3(1e4, 0., 0.);
  for (int i = 0; i < count; i++) {
    vec3 link = capsule(p, seg[i], rad[i].xy);
    if (link.x < strand.x) strand = link;
    if (rad[i].z > 0.) { d = blend(d, strand); strand = vec3(1e4, 0., 0.); }
  }
  float a = clamp(.5 - d.x * scale, 0., 1.);
  if (a <= 0.) { color = vec4(0.); return; }
  // a rounded cross-section: steep at the edge, flat in the middle
  float t = clamp(-d.x / 17., .004, 1.);
  float slope = (1. - t) / sqrt(t * (2. - t));
  vec3 n = normalize(vec3(d.y * slope, -d.z * slope, 1.));
  vec3 h = normalize(normalize(vec3(-.45, .65, .65)) + vec3(0., 0., 1.));
  float shine = pow(max(dot(n, h), 0.), 60.) * .85;
  float rim = pow(1. - n.z, 2.4) * .3;
  float pane = smoothstep(.3, .72, n.y) * (1. - smoothstep(.72, .98, n.y)) * .34;
  color = vec4((vec3(.022, .022, .027) + shine + rim * vec3(.55, .58, .66) + pane) * a, a);
}`;

type Painter = (out: CanvasRenderingContext2D, w: number, h: number, scale: number, pill: Pill, segs: number[], rads: number[]) => void;
let painter: Painter | null | undefined;

function getPainter(): Painter | null {
  if (painter !== undefined) return painter;
  painter = null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.SCISSOR_TEST);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { size: at("size"), scale: at("scale"), pill: at("pill"), seg: at("seg"), rad: at("rad"), count: at("count") };
  canvas.addEventListener("webglcontextlost", () => (painter = null));

  painter = (out, w, h, scale, pill, segs, rads) => {
    const W = Math.round(w * scale);
    const H = Math.round(h * scale);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
    }
    // Shade only the box that holds something.
    let [l, t, r, b] = [pill.x - pill.hx, pill.y - pill.hy, pill.x + pill.hx, pill.y + pill.hy];
    for (let i = 0; i < segs.length; i += 2) {
      l = Math.min(l, segs[i]);
      r = Math.max(r, segs[i]);
      t = Math.min(t, segs[i + 1]);
      b = Math.max(b, segs[i + 1]);
    }
    gl.scissor(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.scissor(Math.floor((l - 6) * scale), Math.floor((h - b - 6) * scale), Math.ceil((r - l + 12) * scale), Math.ceil((b - t + 12) * scale));
    gl.uniform2f(u.size, W, H);
    gl.uniform1f(u.scale, scale);
    gl.uniform4f(u.pill, pill.x, pill.y, pill.hx, pill.hy);
    if (segs.length) {
      gl.uniform4fv(u.seg, segs);
      gl.uniform3fv(u.rad, rads);
    }
    gl.uniform1i(u.count, segs.length / 4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.clearRect(0, 0, W, H);
    out.drawImage(canvas, 0, 0);
  };
  return painter;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Distance from the pill's edge: negative inside it. */
const distance = (x: number, y: number, p: Pill) => Math.hypot(Math.max(Math.abs(x - p.x) - p.hx + p.hy, 0), y - p.y) - p.hy;

/** How far along a ray from the pill's centre the distance reaches `want`. */
function along(angle: number, want: number, p: Pill): Pt {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  let [lo, hi] = [0, 420];
  for (let i = 0; i < 14; i++) {
    const m = (lo + hi) / 2;
    if (distance(p.x + dx * m, p.y + dy * m, p) < want) lo = m;
    else hi = m;
  }
  return [p.x + dx * lo, p.y + dy * lo];
}

// The hand, as capsules [x1, y1, x2, y2, width]. The first finger's tip is the hot spot.
const HAND = 1.25; // drawn this much larger than the numbers below
const PALM = [5, 16.5, 11, 16.5, 13];
const CUFF = [3.5, 26, 12.5, 26, 5.5];
const OPEN = [[0, 1.5, 2, 13, 5], [6, -1, 6.5, 13, 5], [12, 1, 11, 13, 5], [17, 5.5, 14.5, 15, 4.6], [-5, 12.5, 2, 18.5, 5]];
const POINT = [[0, 1.5, 2, 13, 5], [6, 9, 6.5, 13, 5], [11, 10, 11, 14, 5], [15, 12, 14.5, 15, 4.6], [-3, 13, 2, 18.5, 5]];
/** Where strands take hold: five fingertips and two spots on the palm. */
const GRIPS: Pt[] = [[-5, 12.5], [0, 2.5], [6, 0], [12, 2], [17, 6.5], [13.5, 19], [3, 20]];

function drawHand(g: CanvasRenderingContext2D, fingers: number[][]) {
  g.lineCap = "round";
  const pass = (parts: number[][], color: string, grow: number) => {
    g.strokeStyle = color;
    for (const [x1, y1, x2, y2, w] of parts) {
      g.lineWidth = w + grow;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
  };
  pass([CUFF], "#0b0b0c", 2.8);
  pass([CUFF], "#fff", 0);
  // Each finger gets its own outline; the palm then joins them up.
  pass([PALM], "#0b0b0c", 2.8);
  for (const f of fingers) {
    pass([f], "#0b0b0c", 2.8);
    pass([f], "#fff", 0);
  }
  pass([PALM], "#fff", 0);
  pass([[5, 14, 5, 18.5, 1.3], [8.4, 14, 8.4, 19, 1.3], [11.8, 14.5, 11.8, 18.5, 1.3]], "#0b0b0c", 0);
}

/**
 * Bring one button to life. `goo` sits behind the label and `hand` in front of
 * it; both are larger than the button, centred on it.
 */
export function createGoo(button: HTMLElement, goo: HTMLCanvasElement, hand: HTMLCanvasElement, sound: (kind: GooSound) => void) {
  const back = goo.getContext("2d")!;
  const front = hand.getContext("2d")!;
  const paint = getPainter();
  if (!paint) return null; // the CSS pill stays

  // Seven strands that grab, and five hairs between them that only reach.
  const ropes: Rope[] = [0, 1, 2, 3, 4, 5, 6, 0.5, 1.5, 3, 4.5, 5.5].map((slot, i) => ({
    slot,
    grip: i < 7 ? i : -1,
    length: 0,
    phase: Math.random() * 6.28,
    at: Array.from({ length: i < 7 ? 7 : 4 }, (): Pt => [0, 0]),
    was: Array.from({ length: i < 7 ? 7 : 4 }, (): Pt => [0, 0]),
  }));

  let mouse: Pt | null = null; // in viewport pixels
  let held = false;
  let snapped = -1e9;
  let angle = 0;
  let spikes: Spike[] = [];
  let raf = 0;
  let last = 0;
  let owed = 0;
  let visible = false;
  let shows = 0; // times a passing hand has shown what the button does
  let show = 0; // when the current one started
  let cue = 0;
  let owns = false; // this button's hand is standing in for the pointer

  /** A hand that wanders past, so nobody has to guess there is something to touch. */
  const passing = (now: number, pill: Pill): { at: Pt; alpha: number } | null => {
    const t = now - show;
    if (!show || t > 6200) return null;
    let [far, turn, alpha] = [78 + 5 * Math.sin(((t - 2700) / 2300) * 12.5), -0.5, 1];
    if (t < 900) [far, turn, alpha] = [135, -1.05, ease(t / 900)];
    else if (t < 2700) {
      const k = ease((t - 900) / 1800);
      [far, turn] = [135 - 57 * k, -1.05 + 0.55 * k];
    } else if (t > 5000) {
      const k = ease((t - 5000) / 1200);
      [far, turn, alpha] = [78 + 60 * k, -0.5 - 0.4 * k, 1 - k];
    }
    return { at: along(turn, far, pill), alpha };
  };

  const own = (on: boolean) => {
    if (on === owns) return;
    owns = on;
    document.documentElement.classList.toggle("glove", on);
  };

  const frame = (now: number) => {
    raf = 0;
    const box = goo.getBoundingClientRect();
    const [w, h] = [goo.offsetWidth, goo.offsetHeight];
    if (!w) return;
    const scale = Math.min(2, devicePixelRatio || 1);
    for (const c of [goo, hand]) {
      if (c.width !== Math.round(w * scale) || c.height !== Math.round(h * scale)) {
        c.width = Math.round(w * scale);
        c.height = Math.round(h * scale);
      }
    }
    const pill: Pill = { x: w / 2, y: h / 2, hx: button.offsetWidth / 2, hy: button.offsetHeight / 2 };

    let at: Pt | null = mouse && [mouse[0] - box.left, mouse[1] - box.top];
    let d = at ? distance(at[0], at[1], pill) : 1e9;
    const near = d < SENSE + 50;
    let alpha = 1;
    if (near) show = 0;
    else {
      at = null;
      d = 1e9;
      const ghost = passing(now, pill);
      if (ghost) {
        ({ at, alpha } = ghost);
        d = distance(at[0], at[1], pill);
      }
    }
    own(near);

    if (!held && near && d < REACH && d > 4) {
      held = true;
      sound("grab");
    } else if (held && (d > RELEASE || d <= 0)) {
      held = false;
      snapped = now;
      sound("snap");
      for (let i = 0; i < 4; i++) spikes.push({ angle: angle + (i - 1.5) * 0.5 + (Math.random() - 0.5) * 0.3, from: now + i * 40, length: 16 + Math.random() * 14 });
    }
    const sensing = !!at && d < SENSE && d > 0;
    let tilt = 0;
    if (at) {
      if (held) {
        // The strands tug the hand a few pixels toward the pill.
        const [dx, dy] = [pill.x - at[0], pill.y - at[1]];
        const pull = Math.min(7, (RELEASE - d) * 0.05 + 3) / (Math.hypot(dx, dy) || 1);
        at = [at[0] + dx * pull, at[1] + dy * pull];
        tilt = clamp(Math.sin(Math.atan2(dy, dx)) * -0.12 + Math.sign(dx) * 0.16, -0.3, 0.3);
      }
      if (sensing || held) angle = Math.atan2(at[1] - pill.y, at[0] - pill.x);
    }
    const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
    const grips = at ? GRIPS.map(([x, y]): Pt => [at![0] + (x * cos - y * sin) * HAND, at![1] + (x * sin + y * cos) * HAND]) : [];

    owed = Math.min(owed + now - last, STEP * 5);
    last = now;
    const closeness = sensing ? Math.min(1, (SENSE - d) / (SENSE - REACH)) : 0;
    while (owed >= STEP) {
      owed -= STEP;
      for (const r of ropes) {
        const n = r.at.length;
        const strong = r.grip >= 0;
        const a = angle + (r.slot / 6 - 0.5) * 1.25;
        const root = along(a, 0, pill);
        const [nx, ny] = [Math.cos(a), Math.sin(a)];
        const target = held && strong ? grips[r.grip] : null;
        let want = 0;
        if (target) want = Math.hypot(target[0] - root[0], target[1] - root[1]) * 1.04;
        else if (held) want = 16 + 8 * Math.sin(now / 200 + r.phase);
        else if (sensing) want = (strong ? 8 + 58 * closeness ** 2 : 5 + 24 * closeness) * (0.8 + 0.2 * Math.sin(now / 260 + r.phase));
        // Lunge fast, feel slowly, melt back.
        r.length += (want - r.length) * (STEP / 1000) * (target ? 16 : want > r.length ? 4 : 7);
        if (r.length < 0.6) {
          r.length = 0;
          for (let i = 0; i < n; i++) r.at[i] = r.was[i] = [...root];
          continue;
        }
        for (let i = 1; i < n; i++) {
          const [p, q] = [r.at[i], r.was[i]];
          const sway = Math.sin(now / 150 + r.phase + i) * 0.09;
          let [ax, ay] = [nx * 0.15 - ny * sway, ny * 0.15 + nx * sway + 0.09];
          if (sensing && !held && at) {
            const [tx, ty] = [at[0] - p[0], at[1] - p[1]];
            const pull = (1.08 * i) / n / (Math.hypot(tx, ty) || 1);
            ax += tx * pull;
            ay += ty * pull;
          }
          r.was[i] = [p[0], p[1]];
          r.at[i] = [p[0] + (p[0] - q[0]) * 0.927 + ax, p[1] + (p[1] - q[1]) * 0.927 + ay];
        }
        const link = r.length / (n - 1);
        for (let pass = 0; pass < 6; pass++) {
          r.at[0] = [...root];
          if (target) r.at[n - 1] = [...target];
          for (let i = 0; i < n - 1; i++) {
            const [p, q] = [r.at[i], r.at[i + 1]];
            const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
            const off = 1 - link / (Math.hypot(dx, dy) || 1e-3);
            const give = i === 0 ? 0 : target && i === n - 2 ? 1 : 0.5; // the ends are pinned
            p[0] += dx * off * give;
            p[1] += dy * off * give;
            q[0] -= dx * off * (1 - give);
            q[1] -= dy * off * (1 - give);
          }
        }
      }
    }

    const segs: number[] = [];
    const rads: number[] = [];
    for (const r of ropes) {
      if (!r.length) continue;
      const strong = r.grip >= 0;
      const thin = clamp(1.15 - r.length / 300, 0.5, 1); // thinner as it stretches
      const base = (strong ? 2.3 : 0.8) * thin;
      const tip = (strong ? (held ? 1.3 : 0.75) : 0.35) * thin;
      const n = r.at.length - 1;
      for (let i = 0; i < n; i++) {
        segs.push(...r.at[i], ...r.at[i + 1]);
        rads.push(base + ((tip - base) * i) / n, base + ((tip - base) * (i + 1)) / n, i === n - 1 ? 1 : 0); // 1 ends the strand
      }
    }
    spikes = spikes.filter((s) => now - s.from < 520);
    for (const s of spikes) {
      const e = Math.sin(Math.PI * clamp((now - s.from) / 520, 0, 1));
      if (e * s.length < 1 || segs.length >= MAX * 4) continue;
      const root = along(s.angle, 0, pill);
      segs.push(...root, root[0] + Math.cos(s.angle) * s.length * e, root[1] + Math.sin(s.angle) * s.length * e);
      rads.push(2.5 * e + 0.6, 0.4, 1);
    }
    const since = now - snapped;
    const wobble = since < 900 ? Math.sin(since / 55) * Math.exp(-since / 260) : 0;
    paint(back, w, h, scale, { ...pill, hx: pill.hx * (1 + wobble * 0.03), hy: pill.hy * (1 - wobble * 0.08) }, segs, rads);

    front.setTransform(scale, 0, 0, scale, 0, 0);
    front.clearRect(0, 0, w, h);
    if (at) {
      front.save();
      front.globalAlpha = alpha * (near ? 1 : 0.85);
      front.translate(at[0], at[1]);
      front.rotate(tilt);
      front.scale(HAND, HAND);
      drawHand(front, d <= 4 ? POINT : OPEN);
      if (held) {
        // A black band where each strand has hold.
        front.strokeStyle = "#0b0b0c";
        front.lineWidth = 1.4;
        for (const [x, y] of GRIPS) {
          front.beginPath();
          front.ellipse(x, y + 1.5, 3, 1.3, 0.2, 0, 6.3);
          front.stroke();
        }
      }
      front.restore();
    }

    if (visible && (near || (show && now - show < 6200) || since < 900 || spikes.length || ropes.some((r) => r.length))) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const invite = () => {
    clearTimeout(cue);
    if (shows >= 2) return;
    cue = window.setTimeout(() => {
      shows++;
      show = performance.now();
      wake();
      invite();
    }, shows ? 11000 : 1400);
  };

  const move = (e: PointerEvent) => {
    mouse = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null;
    if (!visible || raf || !mouse) return;
    const r = button.getBoundingClientRect();
    if (Math.hypot(Math.max(r.left - mouse[0], 0, mouse[0] - r.right), Math.max(r.top - mouse[1], 0, mouse[1] - r.bottom)) < SENSE + 60) wake();
  };
  const leave = () => {
    mouse = null;
  };
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        wake(); // the resting frame
        invite();
      } else {
        clearTimeout(cue);
        show = 0;
        held = false;
        own(false);
      }
    },
    { rootMargin: "-10% 0px -10% 0px" },
  );
  io.observe(button);
  const ro = new ResizeObserver(wake);
  ro.observe(button);
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);

  // Draw once straight away, so the CSS pill can step aside.
  last = performance.now();
  frame(last);

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(cue);
    visible = false;
    own(false);
    io.disconnect();
    ro.disconnect();
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
    front.clearRect(0, 0, hand.width, hand.height);
  };
}

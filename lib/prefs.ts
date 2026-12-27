"use client";

import { useSyncExternalStore } from "react";
import { KEY } from "@/lib/prefs-script";

// Comfort settings. They live on <html data-*> so CSS can read them, and an
// inline script in the layout sets them before first paint.

export type Prefs = { motion: boolean; sound: boolean; ping: boolean };

const defaults: Prefs = { motion: true, sound: true, ping: true };
let state: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (!state) {
    const d = document.documentElement.dataset;
    state = { motion: d.motion !== "off", sound: d.sound !== "off", ping: d.ping !== "off" };
  }
  return state;
}

export const getPrefs = () => (typeof document === "undefined" ? defaults : read());

export function setPref(key: keyof Prefs, value: boolean) {
  state = { ...read(), [key]: value };
  document.documentElement.dataset[key] = value ? "on" : "off";
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode: the choice lasts for this visit.
  }
  listeners.forEach((l) => l());
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => defaults,
  );
}

let ctx: AudioContext | null = null;

// [starts at, from Hz, to Hz, length, wave, volume]
type Note = [number, number, number, number, OscillatorType, number];
const sounds = {
  tick: [[0, 900, 700, 0.05, "sine", 0.05]],
  drop: [[0, 220, 50, 0.4, "triangle", 0.07]],
  elect: [[0, 420, 840, 0.22, "sine", 0.06]],
  squash: [[0, 320, 80, 0.14, "square", 0.04]],
  // Ping opens on a rise and closes on a fall.
  open: [[0, 300, 620, 0.14, "sine", 0.07], [0.09, 780, 800, 0.24, "sine", 0.04]],
  close: [[0, 620, 270, 0.16, "sine", 0.06]],
  end: [[0, 392, 392, 0.2, "sine", 0.05], [0.09, 494, 494, 0.2, "sine", 0.05], [0.18, 587, 587, 0.2, "sine", 0.05], [0.27, 784, 784, 0.5, "sine", 0.06]],
  secret: [[0, 880, 880, 0.1, "triangle", 0.05], [0.08, 1175, 1175, 0.34, "triangle", 0.05]],
  key: [[0, 1500, 1200, 0.02, "triangle", 0.012]], // Ping typing
  // The sticky button takes hold, and lets go.
  grab: [[0, 380, 900, 0.07, "sine", 0.06]],
  snap: [[0, 1500, 420, 0.06, "triangle", 0.05], [0.03, 180, 90, 0.12, "sine", 0.07]],
} satisfies Record<string, Note[]>;

export type Sound = keyof typeof sounds;

/** Tiny synthesised effects. Browsers keep a page silent until its first click or key press. */
export function play(kind: Sound) {
  if (!getPrefs().sound || navigator.userActivation?.hasBeenActive === false) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  for (const [at, from, to, length, type, volume] of sounds[kind] as Note[]) {
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length);
  }
}

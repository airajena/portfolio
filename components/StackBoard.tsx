"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createPit, type Pit } from "@/lib/pit";
import { play, usePrefs } from "@/lib/prefs";
import type { Tool } from "@/lib/stack";

type Phase = "wait" | "heap" | "busy" | "sorted";

/**
 * The tech stack as labelled rows. On wide screens the tools first fall in as a
 * heap, then sort themselves. Picking one shows the projects that used it.
 */
export default function StackBoard({ groups }: { groups: { group: string; tools: Tool[] }[] }) {
  const { motion } = usePrefs();
  const [phase, setPhase] = useState<Phase>("wait");
  const [name, setName] = useState(groups[0].tools[0].name);
  const [picked, setPicked] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pit = useRef<Pit | null>(null);
  const timer = useRef(0);

  const bodies = () => [...box.current!.querySelectorAll<HTMLElement>("[data-body]")];

  const sort = async () => {
    clearTimeout(timer.current);
    const p = pit.current;
    if (!p) return;
    pit.current = null;
    setPhase("busy");
    play("elect");
    await p.restore(16);
    setPhase("sorted");
  };

  const drop = async () => {
    setPhase("busy");
    play("drop");
    pit.current = await createPit(box.current!, bodies(), { start: "toss", round: true }).catch(() => null);
    setPhase(pit.current ? "heap" : "sorted");
  };

  useEffect(() => {
    const el = box.current!;
    const abort = new AbortController();
    const settle = () => {
      clearTimeout(timer.current);
      pit.current?.destroy();
      pit.current = null;
      setPhase("sorted");
    };
    // A heap taller than the screen would land out of sight, so skip the entrance there.
    if (!motion || innerWidth <= 960 || el.clientHeight > innerHeight) {
      settle();
      return;
    }
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const mixed = bodies().sort(() => Math.random() - 0.5);
        const made = await createPit(el, mixed, { start: "rain", round: true, signal: abort.signal }).catch(() => null);
        if (abort.signal.aborted) return made?.destroy();
        if (!made) return settle();
        pit.current = made;
        setPhase("heap");
        timer.current = window.setTimeout(sort, 3000);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      if (pit.current) settle();
    });
    ro.observe(el);
    return () => {
      abort.abort();
      io.disconnect();
      ro.disconnect();
      clearTimeout(timer.current);
      pit.current?.destroy();
      pit.current = null;
    };
  }, [motion]);

  const group = groups.find((g) => g.tools.some((t) => t.name === name))!;
  const tool = group.tools.find((t) => t.name === name)!;

  const choose = (next: string, el: HTMLElement) => {
    if (innerWidth > 960) return setName(next);
    if (phase === "heap") return; // the details would push the heap apart
    // Details open inside the row here. Keep the tapped tool under the finger.
    const before = el.getBoundingClientRect().top;
    flushSync(() => {
      setName(next);
      setPicked(true);
    });
    scrollBy({ top: el.getBoundingClientRect().top - before, behavior: "instant" });
  };

  // Beside the board on wide screens, inside the chosen row on narrow ones. CSS shows one.
  const details = (where: "side" | "inline") => (
    <div className={`stk-p ${where}`} aria-live="polite">
      <p className="stk-g">{group.group}{tool.main && ", main stack"}</p>
      <p className="stk-n">{tool.name}</p>
      {tool.uses.length ? (
        <>
          <p className="stk-c">Used in {tool.uses.length} {tool.uses.length === 1 ? "project" : "projects"} on this site</p>
          <ul>
            {tool.uses.map((u) => (
              <li key={u.href}>
                {u.href.startsWith("/") ? <Link href={u.href}><b>{u.name}</b><span>{u.note}</span></Link> : <a href={u.href} target="_blank" rel="noopener"><b>{u.name}</b><span>{u.note}</span></a>}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="stk-c">In the toolbox, with no case study here yet.</p>
      )}
    </div>
  );

  return (
    <div className="stk" data-phase={phase}>
      {/* Grabbing a tool cancels the automatic sort. */}
      <div className="stk-b" ref={box} onPointerDown={() => clearTimeout(timer.current)}>
        {groups.map((g, i) => (
          <div className={`stk-r t${i}`} key={g.group}>
            <h3>{g.group}</h3>
            <ul>
              {g.tools.map((t) => (
                <li key={t.name}>
                  <button type="button" data-body="" className={t.main ? "main" : undefined} aria-pressed={t.name === name} onClick={(e) => choose(t.name, e.currentTarget)}>{t.name}</button>
                </li>
              ))}
            </ul>
            {picked && g === group && details("inline")}
          </div>
        ))}
      </div>
      {details("side")}
      <div className="stk-f">
        <p><i />Filled means main stack</p>
        {motion && (
          <button className="cmd" type="button" onClick={phase === "heap" ? sort : drop} disabled={phase === "busy" || phase === "wait"}>
            {phase === "heap" ? "sort ./stack" : "drop ./stack"}
          </button>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { play, usePrefs } from "@/lib/prefs";

// A circuit breaker between two services. Stop the right one and watch the left one cope.
type State = "closed" | "open" | "half";
const words = { closed: "Closed", open: "Open", half: "Half-open" };

export default function BreakerDemo() {
  const { motion } = usePrefs();
  const [alive, setAlive] = useState(true);
  const [state, setState] = useState<State>("closed");
  const [last, setLast] = useState<{ n: number; result: "ok" | "fail" | "fallback" }>({ n: 0, result: "ok" });
  const [log, setLog] = useState<string[]>([]);
  const mem = useRef({ alive: true, state: "closed" as State, fails: 0, wait: 0, n: 0 });
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting));
    io.observe(box.current!);
    const t = setInterval(() => {
      const m = mem.current;
      if (!seen.current) return;
      m.n++;
      let result: "ok" | "fail" | "fallback";
      if (m.state === "open" && --m.wait > 0) result = "fallback";
      else {
        if (m.state === "open") m.state = "half";
        result = m.alive ? "ok" : "fail";
        if (m.alive) {
          m.fails = 0;
          m.state = "closed";
        } else if (++m.fails >= 3 || m.state === "half") {
          m.state = "open";
          m.wait = 4;
        }
      }
      setState(m.state);
      setLast({ n: m.n, result });
      setLog((l) => [...l, { ok: "200 company + reviews", fail: "timeout, waiting on a dead service", fallback: "fallback, answered at once" }[result]].slice(-4));
    }, 1000);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, []);

  const flip = () => {
    mem.current.alive = !alive;
    setAlive(!alive);
    play(alive ? "drop" : "elect");
  };

  return (
    <div className="dm cb" ref={box}>
      <div className="dm-hd">
        <span className="dm-k">jobs to companies</span>
        <span className="dm-c">Breaker <b className={state === "open" ? "bad" : ""}>{words[state]}</b></span>
      </div>
      <div className={`cb-row ${state}`}>
        <span className="node">Jobs</span>
        <span className="wire">
          <i className="gate" />
          {motion && <i key={last.n} className={`pkt ${last.result}`} />}
        </span>
        <button type="button" className={`node${alive ? "" : " dead"}`} onClick={flip} aria-pressed={!alive} data-cur={alive ? "Kill it" : "Bring it back"}>
          Companies
          <small>{alive ? "up" : "down"}</small>
        </button>
      </div>
      <ul className="cb-log" aria-label="Last requests">{log.map((l, i) => <li key={`${last.n}-${i}`} className={l.startsWith("t") ? "bad" : ""}>{l}</li>)}</ul>
      <div className="dm-ft">
        <button className="btn sm ink" type="button" onClick={flip}>{alive ? "Kill the companies service" : "Bring it back"}</button>
      </div>
    </div>
  );
}

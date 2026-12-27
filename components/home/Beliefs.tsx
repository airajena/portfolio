"use client";

import { useRef, useState } from "react";
import BreakerDemo from "@/components/demos/BreakerDemo";
import GateDemo from "@/components/demos/GateDemo";
import RetryDemo from "@/components/demos/RetryDemo";
import ScanDemo from "@/components/demos/ScanDemo";

const beliefs = [
  { title: "The fastest query reads less.", text: "A procurement page loaded 10,000 rows so people could look at 25. Before I tune a query, I ask who needs the answer, and how much of it.", Demo: ScanDemo },
  { title: "Assume every request arrives twice.", text: "Phones lose signal and clients retry. With an idempotency key the second request gets the first receipt, not a second charge.", Demo: RetryDemo },
  { title: "Let the model suggest. Let the code decide.", text: "An LLM can map a ledger. Only a check against the real catalogue can put it in a filed statement. When it isn’t sure, a person decides.", Demo: GateDemo },
  { title: "Things fail. Choose how.", text: "A dead service should cost one feature, not the whole page. After a few timeouts the breaker opens, and everyone gets a quick, honest answer.", Demo: BreakerDemo },
];

export default function Beliefs() {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (on + d + beliefs.length) % beliefs.length;
    setOn(n);
    tabs.current[n]?.focus();
  };
  return (
    <>
      <div className="bk-tabs rv" role="tablist" aria-label="Beliefs" onKeyDown={key}>
        {beliefs.map((b, i) => (
          <button key={b.title} ref={(el) => { tabs.current[i] = el; }} className="bk-tab" type="button" role="tab" id={`bk-t${i}`} aria-controls={`bk-p${i}`} aria-selected={on === i} tabIndex={on === i ? 0 : -1} onClick={() => setOn(i)}>
            <span className="n">0{i + 1}</span>
            <span className="t">{b.title}</span>
          </button>
        ))}
      </div>
      {beliefs.map(({ title, text, Demo }, i) => (
        <article key={title} className="bk-p" role="tabpanel" id={`bk-p${i}`} aria-labelledby={`bk-t${i}`} hidden={on !== i}>
          {on === i && (
            <>
              <div className="bk-vis"><Demo /></div>
              <div className="txt">
                <span className="bk-n" aria-hidden="true">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </>
          )}
        </article>
      ))}
    </>
  );
}

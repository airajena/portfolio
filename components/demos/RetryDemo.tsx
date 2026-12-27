"use client";

import { useState } from "react";
import { play } from "@/lib/prefs";

// Tap twice, like a phone with bad signal. The key decides how many times it counts.
type Row = { id: number; kind: "charge" | "replay" };

export default function RetryDemo() {
  const [key, setKey] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [n, setN] = useState(0);
  const charges = rows.filter((r) => r.kind === "charge").length;

  const pay = () => {
    play("tick");
    setN((x) => x + 1);
    setRows((r) => [...r, { id: n, kind: key && r.some((x) => x.kind === "charge") ? ("replay" as const) : ("charge" as const) }].slice(-4));
  };
  const flip = () => {
    setKey((k) => !k);
    setRows([]);
  };

  return (
    <div className="dm rt">
      <div className="dm-hd">
        <span className="dm-k">POST /transfers</span>
        <span className="dm-c"><b className={charges > 1 ? "bad" : ""}>₹{(charges * 500).toLocaleString("en-IN")}</b> charged</span>
      </div>
      <div className="rt-log" aria-live="polite">
        {rows.length === 0 && <p>Send it, then send it again.</p>}
        {rows.map((r) => (
          <div key={r.id} className={r.kind}>
            <span>{r.kind === "charge" ? "201 Created" : "200 Replayed"}</span>
            <span>{r.kind === "charge" ? "DR wallet 500 · CR system 500" : "Stored receipt, no new rows"}</span>
          </div>
        ))}
      </div>
      <div className="dm-ft">
        <button className="btn sm" type="button" onClick={pay}>Send ₹500</button>
        <label className="ck">
          <button className="sw" type="button" role="switch" aria-checked={key} onClick={flip} aria-label="Idempotency key" />
          Idempotency-Key
        </label>
      </div>
    </div>
  );
}

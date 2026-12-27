"use client";

import { useState } from "react";

// The mapping gate from ArthaMatrix: in the catalogue, and confident enough, or a person decides.
const rows = [
  { ledger: "HDFC Current A/c", head: "Cash and bank balances", p: 0.97, real: true },
  { ledger: "Sundry Creditors", head: "Trade payables", p: 0.91, real: true },
  { ledger: "Office Rent", head: "Other expenses", p: 0.84, real: true },
  { ledger: "Suspense", head: "Other current assets", p: 0.58, real: true },
  { ledger: "Director Loan", head: "Friendly borrowings", p: 0.93, real: false },
];

export default function GateDemo() {
  const [min, setMin] = useState(70);
  const passed = rows.filter((r) => r.real && r.p * 100 >= min).length;
  return (
    <div className="dm gt">
      <div className="dm-hd">
        <span className="dm-k">Ledger mapping, sample</span>
        <span className="dm-c"><b>{passed}</b> of {rows.length} suggested</span>
      </div>
      <ul>
        {rows.map((r) => {
          const ok = r.real && r.p * 100 >= min;
          return (
            <li key={r.ledger} className={ok ? "ok" : "no"}>
              <span><b>{r.ledger}</b>{r.head}</span>
              <em>{r.p.toFixed(2)}</em>
              <span className="tag">{ok ? "Suggested" : r.real ? "To a person" : "Not a real head"}</span>
            </li>
          );
        })}
      </ul>
      <label className="gt-r">
        <span>Minimum confidence <b>{(min / 100).toFixed(2)}</b></span>
        <input type="range" min={50} max={99} value={min} onChange={(e) => setMin(+e.target.value)} />
      </label>
    </div>
  );
}

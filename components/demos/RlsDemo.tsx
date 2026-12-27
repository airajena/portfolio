"use client";

import { useState } from "react";

// Row-level security in the Fineract BI stack: the same dashboard, three readers.
const offices = [
  ["Head office", 72],
  ["Nairobi", 46],
  ["Pune", 88],
  ["Accra", 34],
  ["Lima", 58],
] as const;
const users = [
  { name: "admin", sees: () => true, note: "Role ADMIN: every office." },
  { name: "pune_manager", sees: (i: number) => i === 2, note: "Mapped to one office: one row." },
  { name: "(empty)", sees: () => false, note: "No username, no rows. It fails closed." },
];

export default function RlsDemo() {
  const [u, setU] = useState(1);
  const user = users[u];
  return (
    <div className="panel rls">
      <div className="dm-hd">
        <span className="dm-k">Portfolio at risk, by office</span>
        <span className="dm-k">Sample data</span>
      </div>
      <div className="rls-c" role="img" aria-label={`Signed in as ${user.name}. ${user.note}`}>
        {offices.map(([name, v], i) => (
          <div key={name} className={user.sees(i) ? "" : "off"}>
            <span>{name}</span>
            <i><b style={{ transform: `scaleX(${user.sees(i) ? v / 100 : 0})`, transitionDelay: `${i * 40}ms` }} /></i>
          </div>
        ))}
      </div>
      <div className="rls-u">
        <span className="dm-k">Signed in as</span>
        <div className="seg lt" role="group" aria-label="Signed in as">
          {users.map((x, i) => <button key={x.name} type="button" aria-pressed={u === i} onClick={() => setU(i)}>{x.name}</button>)}
        </div>
        <p className="dm-note" aria-live="polite">{user.note}</p>
      </div>
    </div>
  );
}

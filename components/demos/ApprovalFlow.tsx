"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/prefs";

// A submission walking GAIL's approval workflow. Any step can send it back.
const steps = [
  ["Draft", "JV data entry", "J1"],
  ["JV review", "JV approver", "J2"],
  ["GAIL review", "Reviewer", "G2"],
  ["Final approval", "Senior management", "G3"],
  ["Finalized", "Visible in dashboards", "✓"],
] as const;
const route = [0, 1, 2, 1, 2, 3, 4, 4];

export default function ApprovalFlow() {
  const { motion } = usePrefs();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!motion) return setN(route.length - 1);
    const t = setInterval(() => setN((x) => (x + 1) % route.length), 1500);
    return () => clearInterval(t);
  }, [motion]);
  const at = route[n];
  const back = n > 0 && at < route[n - 1];
  return (
    <div className="panel af">
      <div className="dm-hd">
        <span className="dm-k">Submission, Q3</span>
        <span className={`tag${at === 4 ? " now" : ""}`}>{back ? "Sent back" : at === 4 ? "Finalized" : "In review"}</span>
      </div>
      <ol style={{ "--at": at } as React.CSSProperties} className={back ? "back" : ""}>
        {steps.map(([name, who, role], i) => (
          <li key={name} className={i < at ? "done" : i === at ? "here" : ""}>
            <i>{role}</i>
            <span><b>{name}</b>{who}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

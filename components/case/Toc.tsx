"use client";

import { useEffect, useState } from "react";
import { spy } from "@/lib/spy";

/** "On this page", marking the section being read. */
export default function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  useEffect(() => spy(items.map((i) => i.id), 0.3, (id) => setOn(id || items[0]?.id)), [items]);
  return (
    <nav className="toc" aria-label="On this page">
      <p className="ft-k">On this page</p>
      <ol>{items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={on === i.id ? "location" : undefined}>{i.label}</a></li>)}</ol>
    </nav>
  );
}

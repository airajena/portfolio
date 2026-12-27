"use client";

import { useEffect, useRef, useState } from "react";
import { spy } from "@/lib/spy";

export default function JumpNav({ items }: { items: { id: string; label: string; n: number }[] }) {
  const [on, setOn] = useState("");
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => spy(items.map((i) => i.id), 0.4, setOn), [items]);
  // On phones the row scrolls sideways; keep the current shelf in view.
  useEffect(() => {
    const ul = list.current!;
    const a = ul.querySelector<HTMLElement>("[aria-current]");
    ul.scrollTo({ left: a ? a.offsetLeft - ul.clientWidth / 2 + a.offsetWidth / 2 : 0, behavior: "smooth" });
  }, [on]);
  return (
    <nav className="jump" aria-label="Kinds of work">
      <ul ref={list}>
        {items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} aria-current={on === i.id ? "location" : undefined}>{i.label} <span>{i.n}</span></a></li>
        ))}
      </ul>
    </nav>
  );
}

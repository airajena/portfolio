"use client";

import { askPing } from "@/components/Island";

/** Opens Ping with a question already asked. */
export default function AskButton({ q, className, children, label }: { q?: string; className: string; children: React.ReactNode; label?: string }) {
  return (
    <button className={className} type="button" aria-label={label} onClick={() => askPing(q)}>
      {children}
    </button>
  );
}

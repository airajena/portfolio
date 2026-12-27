import type { ReactNode } from "react";

/** Inline **bold**, `code` and [links](url). */
export function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((s, i) => {
    if (s.startsWith("**")) return <strong key={i}>{s.slice(2, -2)}</strong>;
    if (s.startsWith("`")) return <code key={i}>{s.slice(1, -1)}</code>;
    const link = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener">{link[1]}</a>;
    return s;
  });
}

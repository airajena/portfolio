import Link from "next/link";
import AskButton from "@/components/AskButton";
import Goo from "@/components/Goo";
import Viz from "@/components/viz/Viz";
import type { CaseStudy } from "@/lib/cases";
import { look } from "@/lib/present";

type Props = { c: CaseStudy; no?: string; media?: React.ReactNode; delay?: 1 | 2 | 3 };

/** A case file. With `media` it becomes the wide version with a working demo beside it. */
export default function CaseCard({ c, no, media, delay }: Props) {
  const l = look(c);
  return (
    <article className={`cc ${l.tone}${media ? " big" : ""} rv${delay ? ` d${delay}` : ""}`}>
      <Link className="cc-hit" href={`/work/${c.slug}`} aria-label={`${c.name}: ${l.line}`} data-cur="Open the case" />
      <div className="cc-main">
        <div className="cc-top">
          <h3 className="cc-name" style={{ margin: 0 }}>{c.name}<small>{l.org}</small></h3>
          {no && <span className="cc-no">{no}</span>}
        </div>
        {!media && <Viz slug={c.slug} />}
        <p className={`cc-fig${l.fig.length > 8 ? " long" : ""}`}><span className="hl">{l.fig}</span>{l.unit && <small>{l.unit}</small>}</p>
        <p className="cc-th">{l.line}</p>
        <p className="cc-meta">{c.role} · {c.year}<br />{c.stack.slice(0, 4).join(", ")}</p>
        <div className="cc-ft">
          {media ? (
            <Goo href={`/work/${c.slug}`} tabIndex={-1} aria-hidden="true">Open the case</Goo>
          ) : (
            <Link className="pill k" href={`/work/${c.slug}`} tabIndex={-1} aria-hidden="true">Open the case</Link>
          )}
          {media && <AskButton className="pill" q={`${c.name} architecture`} label={`Ask Ping about ${c.name}`}>Ask Ping</AskButton>}
        </div>
      </div>
      {media && <div className="cc-media">{media}</div>}
    </article>
  );
}

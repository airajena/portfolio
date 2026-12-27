import type { CaseBlock, CaseSection } from "@/lib/cases";
import { sectionId } from "@/lib/ask-index";
import Code from "@/components/case/Code";
import Diagram from "@/components/case/Diagram";
import { rich } from "@/components/case/rich";

function Block({ b }: { b: CaseBlock }) {
  if ("p" in b) return <p>{rich(b.p)}</p>;
  if ("callout" in b) return <aside className="call">{rich(b.callout)}</aside>;
  if ("list" in b) return <ul className="list">{b.list.map((t) => <li key={t}>{rich(t)}</li>)}</ul>;
  if ("code" in b) return <Code {...b.code} />;
  if ("diagram" in b) return <Diagram data={b.diagram} />;
  if ("metrics" in b)
    return (
      <dl className="mets">
        {b.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}
      </dl>
    );
  if ("steps" in b)
    return (
      <ol className="steps">
        {b.steps.map((s) => <li key={s.title}><b>{s.title}</b><span>{rich(s.detail)}</span></li>)}
      </ol>
    );
  return (
    <div className="decs">
      {b.decisions.map((d) => (
        <div key={d.title}>
          <h3>{d.title}</h3>
          <p>{rich(d.why)}</p>
          <p className="trade"><b>Trade-off</b>{rich(d.tradeoff)}</p>
        </div>
      ))}
    </div>
  );
}

export default function Blocks({ sections }: { sections: CaseSection[] }) {
  return (
    <div className="prose">
      {sections.map((s) => (
        <section key={s.heading} id={sectionId(s.heading)} data-sec={s.heading} data-line="Reading">
          <h2>{s.heading}</h2>
          {s.blocks.map((b, i) => <Block key={i} b={b} />)}
        </section>
      ))}
    </div>
  );
}

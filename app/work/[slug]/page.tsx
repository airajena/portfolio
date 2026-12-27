import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AskButton from "@/components/AskButton";
import CaseCard from "@/components/CaseCard";
import Blocks from "@/components/case/Blocks";
import Exhibit from "@/components/case/Exhibit";
import Toc from "@/components/case/Toc";
import "@/components/case/case.css";
import { sectionId } from "@/lib/ask-index";
import { cases, findCase } from "@/lib/cases";
import { look } from "@/lib/present";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => cases.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findCase((await params).slug);
  if (!c) return {};
  return { title: c.name, description: c.card, openGraph: { title: `${c.name} · Aira Jena`, description: c.card, url: `/work/${c.slug}` } };
}

const shelf = { Work: ["Company experience", "company"], "Open source": ["Open source", "open-source"], Personal: ["Personal projects", "personal"] } as const;

export default async function CasePage({ params }: Props) {
  const c = findCase((await params).slug);
  if (!c) notFound();
  const l = look(c);
  const [shelfName, shelfId] = shelf[c.kind];
  const i = cases.indexOf(c);
  const next = [cases[(i + 1) % cases.length], cases[(i + 2) % cases.length]];
  const toc = [...c.sections.map((s) => ({ id: sectionId(s.heading), label: s.heading })), ...(c.oss ? [{ id: "pull-requests", label: "Pull requests" }] : [])];

  return (
    <main id="main">
      <header className={`cs-hero ${l.tone}`} data-sec={c.name} data-line={shelfName}>
        <div className="crumb">
          <Link href={`/work#${shelfId}`}>← {shelfName}</Link>
          <span>{l.org}</span>
        </div>
        <h1 className="rv">{c.headline[0]} <span className="hl">{c.headline[1]}{/[.!?]$/.test(c.headline[1]) ? "" : "."}</span></h1>
        <p className="cs-lede rv d1">{c.lede}</p>
        <dl className="cs-facts rv d2">
          <div><dt>Role</dt><dd style={{ fontSize: "17px", letterSpacing: "-.01em", lineHeight: 1.35 }}>{c.role}<br />{c.year}</dd></div>
          {c.stickers.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
        </dl>
        <div className="cs-links">
          {c.links.map((x) => <a key={x.href} className="pill k" href={x.href} target="_blank" rel="noopener">{x.label} ↗</a>)}
          <AskButton className="pill" q={`${c.name} key decisions`} label={`Ask Ping about ${c.name}`}>Ask Ping</AskButton>
        </div>
      </header>

      <div className="cs-body">
        <aside className="cs-side">
          <Toc items={toc} />
          <ul className="chips" aria-label="Stack">{c.stack.map((s) => <li key={s} className="chip">{s}</li>)}</ul>
        </aside>
        <div style={{ minWidth: 0 }}>
          <Exhibit slug={c.slug} />
          {c.results.length > 0 && (
            <div className="res rv">
              <h2>Before and after</h2>
              {c.results.map((r) => {
                const max = Math.max(r.before, r.after);
                const [b, a] = r.display ?? [`${r.before}${r.unit}`, `${r.after}${r.unit}`];
                return (
                  <div className="res-r" key={r.label}>
                    <p>{r.label}</p>
                    <div><span>Before</span><i><b style={{ width: `${(r.before / max) * 100}%` }} /></i><em>{b}</em></div>
                    <div className="new"><span>After</span><i><b style={{ width: `${(r.after / max) * 100}%` }} /></i><em>{a}</em></div>
                  </div>
                );
              })}
            </div>
          )}
          <Blocks sections={c.sections} />
          {c.oss && (
            <section className="prose" id="pull-requests" style={{ marginTop: "clamp(52px, 6.4vw, 88px)" }}>
              <h2>Pull requests</h2>
              <ul className="prs">
                {c.oss.prs.map((p) => (
                  <li key={p.href}>
                    <a className={p.state} href={p.href} target="_blank" rel="noopener"><i /><span className="t">{p.title}</span><span className="m">{p.number} · {p.state}</span></a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <section className="next" aria-labelledby="next-h">
        <h2 className="h2" id="next-h">Keep <span className="srf">going.</span></h2>
        <div className="cg-row">{next.map((n, k) => <CaseCard key={n.slug} c={n} delay={k ? 1 : undefined} />)}</div>
      </section>
    </main>
  );
}

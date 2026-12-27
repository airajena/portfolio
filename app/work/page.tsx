import type { Metadata } from "next";
import Link from "next/link";
import CaseCard from "@/components/CaseCard";
import ContactBlock from "@/components/ContactBlock";
import DotGlyph from "@/components/DotGlyph";
import ApprovalFlow from "@/components/demos/ApprovalFlow";
import WaveTrace from "@/components/demos/WaveTrace";
import Viz from "@/components/viz/Viz";
import "@/components/demos/demos.css";
import "@/components/case/case.css";
import { cases, findCase } from "@/lib/cases";
import { fun } from "@/lib/fun";
import JumpNav from "./JumpNav";
import "./work.css";

export const metadata: Metadata = {
  title: "Work",
  description: "Company projects, open source, personal systems and small things built for fun, each with its own case study.",
};

const work = cases.filter((c) => c.kind === "Work");
const oss = cases.filter((c) => c.kind === "Open source");
const personal = cases.filter((c) => c.kind === "Personal");
const [artha, gail] = ["arthamatrix", "gail-samuhika-portal"].map((s) => findCase(s)!);
const others = work.filter((c) => c !== artha && c !== gail);

const shelves = [
  { id: "company", label: "Company experience", n: work.length },
  { id: "open-source", label: "Open source", n: oss.length },
  { id: "personal", label: "Personal projects", n: personal.length },
  { id: "fun", label: "For fun", n: fun.length },
];

export default function Work() {
  return (
    <main id="main">
      <header className="ph" data-sec="Work" data-line="Four shelves. Pick one.">
        <p className="lbl rv">Work</p>
        <h1 className="h1 rv d1">Things that <span className="srf hl">shipped.</span></h1>
        <p className="sec-sub rv d2">Systems for companies, for open source, for learning, and for no reason at all. The first three shelves have full case studies with architecture, code and the trade-offs.</p>
      </header>
      <JumpNav items={shelves} />

      <section className="sec shelf" id="company" aria-labelledby="company-h" data-sec="Company" data-line="BLG Technologies, since 2025">
        <div className="sec-hd">
          <div><p className="lbl rv">BLG Technologies, Feb 2025 to now</p><h2 className="h2 rv d1" id="company-h">Company <span className="srf">experience.</span></h2></div>
          <p className="sec-sub rv d2">From intern to SDE-I: a product end to end, platforms for public-sector clients, and the infrastructure under all of it.</p>
        </div>
        <div className="cg">
          <CaseCard c={artha} media={<WaveTrace />} />
          <CaseCard c={gail} media={<ApprovalFlow />} />
          <div className="cg-row three">{others.map((c, i) => <CaseCard key={c.slug} c={c} delay={i ? (i as 1 | 2) : undefined} />)}</div>
        </div>
      </section>

      <section className="sec shelf" id="open-source" aria-labelledby="oss-h" data-sec="Open source" data-line="70 merged pull requests">
        <div className="sec-hd">
          <div><p className="lbl rv">Apache, Mifos, Eclipse</p><h2 className="h2 rv d1" id="oss-h">Open <span className="srf">source.</span></h2></div>
          <p className="sec-sub rv d2">What each project wanted, what I made, and what happened. Mostly Apache Fineract, the open-source core banking system.</p>
        </div>
        <div className="oss">
          {oss.map((c) => (
            <article className="os rv" key={c.slug}>
              <div className="os-l">
                <p>{c.oss!.org} · {c.oss!.since}</p>
                <h3><Link href={`/work/${c.slug}`}>{c.name}</Link></h3>
                <Viz slug={c.slug} />
                <strong>{c.oss!.result.value}</strong>
                <small>{c.oss!.result.label}</small>
              </div>
              <div className="os-r">
                <dl>
                  <div><dt>Wanted</dt><dd>{c.oss!.wanted}</dd></div>
                  <div><dt>Made</dt><dd>{c.oss!.made}</dd></div>
                  <div><dt>Happened</dt><dd>{c.oss!.stats.map((s) => `${s.value} ${s.label.replace(/\b[A-Z][a-z]+\b/g, (w) => w.toLowerCase())}`).join(", ")}.</dd></div>
                </dl>
                <details>
                  <summary>Pull requests</summary>
                  <ul className="prs">
                    {c.oss!.prs.map((p) => (
                      <li key={p.href}><a className={p.state} href={p.href} target="_blank" rel="noopener"><i /><span className="t">{p.title}</span><span className="m">{p.number} · {p.state}</span></a></li>
                    ))}
                  </ul>
                </details>
                <Link className="btn sm ink os-go" href={`/work/${c.slug}`}>Open the case <span className="ar">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="sec shelf" id="personal" aria-labelledby="personal-h" data-sec="Personal" data-line="What frameworks hide">
        <div className="sec-hd">
          <div><p className="lbl rv">On my own time</p><h2 className="h2 rv d1" id="personal-h">Personal <span className="srf">projects.</span></h2></div>
          <p className="sec-sub rv d2">Systems I built to learn what frameworks hide: concurrency, distributed matching, payments and service boundaries.</p>
        </div>
        <div className="cg-row">{personal.map((c, i) => <CaseCard key={c.slug} c={c} delay={i % 2 ? 1 : undefined} />)}</div>
      </section>

      <section className="sec shelf" id="fun" aria-labelledby="fun-h" data-sec="For fun" data-line="No roadmap, no standups">
        <div className="sec-hd">
          <div><p className="lbl rv">No roadmap</p><h2 className="h2 rv d1" id="fun-h">Just for <span className="srf">fun.</span></h2></div>
          <p className="sec-sub rv d2">Small things built to try an idea or a stack. Each one opens its repo.</p>
        </div>
        <div className="fun">
          {fun.map((f) => (
            <a className="fn" key={f.title} href={f.href} target="_blank" rel="noopener" data-cur="Open the repo">
              <DotGlyph name={f.glyph} />
              <b>{f.title}</b>
              <span>{f.line}</span>
              <small>{f.stack.join(", ")}</small>
            </a>
          ))}
        </div>
      </section>

      <ContactBlock />
    </main>
  );
}

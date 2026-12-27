import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactBlock from "@/components/ContactBlock";
import PathList from "@/components/PathList";
import StackBoard from "@/components/StackBoard";
import { about } from "@/lib/about";
import { site } from "@/lib/site";
import { stack } from "@/lib/stack";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description: "Aira Jena is a backend engineer at BLG Technologies and a Google Summer of Code 2026 contributor at Apache Fineract.",
};

export default function About() {
  return (
    <main id="main">
      <header className="ab-h" data-sec="About" data-line="The person behind the pipelines">
        <div>
          <p className="lbl rv">About</p>
          <h1 className="h1 rv d1">Hi, I’m <span className="srf hl">Aira.</span></h1>
          <p className="sec-sub rv d2">{about.hero.sub}</p>
          <div className="ct-row rv d3">
            <a className="btn" href={site.resume} target="_blank" rel="noopener">Resume (PDF)</a>
            <Link className="btn line" href="/contact">Write to me</Link>
          </div>
        </div>
        <div className="pic rv d1">
          <Image src={about.hero.photo} alt="Portrait of Aira Jena in a navy suit" width={900} height={1083} priority sizes="(max-width: 960px) 380px, 34vw" />
          <i /><i /><i /><i />
          <span aria-hidden="true">SDE-I · GSoC ’26</span>
        </div>
      </header>

      <section className="sec" aria-labelledby="story-h" data-sec="Story" data-line="The short version">
        <div className="story">
          <h2 className="h2 rv" id="story-h">The short <span className="srf">version.</span></h2>
          <div>{about.story.paragraphs.map((p) => <p key={p} className="rv">{p}</p>)}</div>
        </div>
      </section>

      <section className="sec" id="path" aria-labelledby="path-h" data-sec="Path" data-line="Intern to SDE-I in a year">
        <div className="sec-hd">
          <div><p className="lbl rv">Experience</p><h2 className="h2 rv d1" id="path-h">The <span className="srf">path.</span></h2></div>
          <p className="sec-sub rv d2">Each row opens the case study behind it.</p>
        </div>
        <PathList detail />
      </section>

      <section className="sec" id="stack" aria-labelledby="stack-h" data-sec="Stack" data-line="Pick a tool, see where it was used">
        <div className="sec-hd">
          <div><p className="lbl rv">Tools</p><h2 className="h2 rv d1" id="stack-h">The <span className="srf">stack.</span></h2></div>
          <p className="sec-sub rv d2">Pick a tool to see the projects that used it. Or drop the lot and throw things around.</p>
        </div>
        <StackBoard groups={stack} />
      </section>

      <section className="sec" id="recognition" aria-labelledby="rec-h" data-sec="Recognition" data-line="Contests and certificates">
        <h2 className="h2 rv" id="rec-h" style={{ marginBottom: "clamp(28px, 4vw, 48px)" }}>For the <span className="srf">record.</span></h2>
        <div className="rec rv">
          <div>
            <h3>Achievements</h3>
            <ul>{about.achievements.map((a) => <li key={a.title}><b>{a.title}</b>{a.detail}</li>)}</ul>
          </div>
          <div>
            <h3>Certifications</h3>
            <ul>{about.certifications.map((c) => <li key={c.name}><b>{c.name}</b>{c.note}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="said-h" data-sec="Reviews" data-line="Straight from the pull requests">
        <div className="sec-hd">
          <div><p className="lbl rv">Code review</p><h2 className="h2 rv d1" id="said-h">What maintainers <span className="srf">said.</span></h2></div>
          <p className="sec-sub rv d2">Quoted from the pull requests themselves. Each card opens the thread.</p>
        </div>
        <div className="qs">
          {about.testimonials.map((t, i) => (
            <a key={t.href} className={`rv d${i + 1}`} href={t.href} target="_blank" rel="noopener" data-cur="Open the thread">
              <q>{t.quote}</q>
              <span><b>{t.name}, {t.role}</b>{t.context}</span>
            </a>
          ))}
        </div>
      </section>

      <ContactBlock />
    </main>
  );
}

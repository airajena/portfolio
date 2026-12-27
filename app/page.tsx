import Link from "next/link";
import AskButton from "@/components/AskButton";
import CaseCard from "@/components/CaseCard";
import ContactBlock from "@/components/ContactBlock";
import PathList from "@/components/PathList";
import PostList from "@/components/PostList";
import RlsDemo from "@/components/demos/RlsDemo";
import WaveTrace from "@/components/demos/WaveTrace";
import Beliefs from "@/components/home/Beliefs";
import Hero from "@/components/home/Hero";
import Race from "@/components/home/Race";
import "@/components/demos/demos.css";
import { posts } from "@/lib/blog";
import { cases, findCase } from "@/lib/cases";
import "./home.css";

const featured = ["arthamatrix", "fineract-business-intelligence", "hexride", "apache-fineract-core"];
const [artha, bi, hex, core] = featured.map((s) => findCase(s)!);
const rest = cases.filter((c) => !featured.includes(c.slug));

const stats = [
  { k: "Apache, Mifos and Eclipse", v: "70", l: "pull requests, reviewed and merged by maintainers", q: "Which open source pull requests were merged?" },
  { k: "BLG infrastructure", v: "50+", l: "AWS resources moved into Terraform, with no downtime", q: "Terraform import AWS resources" },
  { k: "GAIL (India)", v: "28", l: "joint ventures reporting through one portal", q: "GAIL approval workflow" },
  { k: "LeetCode", v: "2058", l: "peak contest rating, Knight, top 2%", q: "LeetCode rating" },
  { k: "Tender intelligence", v: "10K+", l: "tenders read and judged a day, up from 50", q: "Tender eligibility rules" },
  { k: "Oracle", v: "3", l: "certifications in cloud development, DevOps and agentic AI", q: "Oracle certifications" },
];

const Eyes = () => <i className="it-eyes" aria-hidden="true"><i /><i /></i>;

export default function Home() {
  return (
    <main id="main">
      <Hero />

      <section className="sec" id="work" aria-labelledby="work-h" data-sec="Work" data-line="Four case files. Open one.">
        <div className="sec-hd">
          <div><p className="lbl rv">Selected work</p><h2 className="h2 rv d1" id="work-h">Four case <span className="srf">files.</span></h2></div>
          <p className="sec-sub rv d2">Real systems, two of them with <span className="hl">a working model</span> beside the story. Poke it, then read how it was built.</p>
        </div>
        <div className="cg">
          <CaseCard c={artha} no="01 / 04" media={<WaveTrace />} />
          <CaseCard c={bi} no="02 / 04" media={<RlsDemo />} />
          <div className="cg-row">
            <CaseCard c={hex} no="03 / 04" />
            <CaseCard c={core} no="04 / 04" delay={1} />
          </div>
        </div>
        <div className="more rv">
          <p className="more-n">+{rest.length}</p>
          <div>
            <h3>More systems, each with its own case study.</h3>
            <ul className="chips">{rest.map((c) => <li key={c.slug}><Link className="chip" href={`/work/${c.slug}`}>{c.name}</Link></li>)}</ul>
          </div>
          <Link className="btn line sm" href="/work">See all the work <span className="ar">→</span></Link>
        </div>
      </section>

      <section className="sec" id="path" aria-labelledby="path-h" data-sec="Path" data-line="Intern to SDE-I in a year">
        <div className="sec-hd">
          <div><p className="lbl rv">Since 2025</p><h2 className="h2 rv d1" id="path-h">The <span className="srf">path.</span></h2></div>
          <p className="sec-sub rv d2">Infrastructure first, then AI pipelines, then the financial core. <span className="hl">Open source</span> the whole way along.</p>
        </div>
        <PathList />
      </section>

      <section className="sec" id="beliefs" aria-labelledby="beliefs-h" data-sec="Beliefs" data-line="Rule four has a kill switch">
        <div className="sec-hd">
          <div><p className="lbl rv">How I work</p><h2 className="h2 rv d1" id="beliefs-h">Four <span className="srf">beliefs.</span></h2></div>
          <p className="sec-sub rv d2">Pick one. Each has something to break, and each comes from <span className="hl">a system on this site.</span></p>
        </div>
        <Beliefs />
      </section>

      <section className="sec" id="numbers" aria-labelledby="numbers-h" data-sec="Numbers" data-line="Run the race. It’s slow.">
        <div className="sec-hd">
          <div><p className="lbl rv">Impact</p><h2 className="h2 rv d1" id="numbers-h">In <span className="srf">numbers.</span></h2></div>
          <p className="sec-sub rv d2">Real figures from real systems. Ask Ping where any of them comes from.</p>
        </div>
        <div className="im">
          <Race />
          {stats.map((s, i) => (
            <AskButton key={s.k} className={`it rv d${(i % 2) + 1}`} q={s.q}>
              <span className="it-k">{s.k}</span>
              <span className="it-v">{s.v}</span>
              <span className="it-l">{s.l}</span>
              <span className="it-ask"><Eyes />Ask Ping</span>
            </AskButton>
          ))}
          <AskButton className="it wide rv d1" q="Hackathon achievements">
            <span className="it-k">Recognition</span>
            <span className="it-rl">
              <span><b>Finalist</b>Smart Odisha Hackathon</span>
              <span><b>Semi-finalist</b>Flipkart Grid, and Tata Imagination Challenge</span>
              <span><b>GSoC 2026</b>Contributor, Apache Fineract</span>
              <span><b>Selected</b>Buildspace season 3</span>
            </span>
            <span className="it-ask"><Eyes />Ask Ping</span>
          </AskButton>
        </div>
      </section>

      <section className="sec" id="writing" aria-labelledby="writing-h" data-sec="Blog" data-line="Notes from the case files">
        <div className="sec-hd">
          <div><p className="lbl rv">Blog</p><h2 className="h2 rv d1" id="writing-h">Field <span className="srf">notes.</span></h2></div>
          <p className="sec-sub rv d2">What broke, what fixed it, and what it cost. Short, with the code left in.</p>
        </div>
        <div className="rv"><PostList posts={posts.slice(0, 3)} /></div>
        <p style={{ margin: "22px 0 0" }}><Link className="lnk" href="/blog">Read all the notes <span className="ar">→</span></Link></p>
      </section>

      <ContactBlock />
    </main>
  );
}

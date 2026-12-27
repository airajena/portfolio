import type { Metadata } from "next";
import Link from "next/link";
import ContactBlock from "@/components/ContactBlock";
import DotGlyph from "@/components/DotGlyph";
import { minutes, posts } from "@/lib/blog";
import Notes from "./Notes";
import "./blog.css";

export const metadata: Metadata = {
  title: "Blog",
  description: "Field notes on slow queries, retries, security that fails closed, and other things that broke.",
};

export default function Blog() {
  const [first] = posts;
  return (
    <main id="main">
      <header className="ph" data-sec="Blog" data-line="Things that broke, written down">
        <p className="lbl rv">Blog</p>
        <h1 className="h1 rv d1">Field <span className="srf hl">notes.</span></h1>
        <p className="sec-sub rv d2">What broke, what fixed it, and what it cost. Every note comes out of a system on this site, with the code left in.</p>
      </header>

      <Link className="lead rv" href={`/blog/${first.slug}`} data-cur="Read">
        <div>
          <span className="pr-m"><span className="tag">{first.topic}</span>{minutes(first)} min read</span>
          <h2>{first.title} <span className="srf hl">{first.accent}.</span></h2>
          <p>{first.lede}</p>
        </div>
        <DotGlyph name={first.glyph} />
      </Link>

      <section className="sec" aria-labelledby="all-h" data-sec="All notes" data-line="Filter by topic">
        <h2 className="h2 rv" id="all-h" style={{ marginBottom: 28 }}>All <span className="srf">notes.</span></h2>
        <Notes />
      </section>

      <ContactBlock />
    </main>
  );
}

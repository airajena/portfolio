import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DotGlyph from "@/components/DotGlyph";
import PostList from "@/components/PostList";
import Blocks from "@/components/case/Blocks";
import Toc from "@/components/case/Toc";
import "@/components/case/case.css";
import { sectionId } from "@/lib/ask-index";
import { findPost, minutes, posts } from "@/lib/blog";
import { findCase } from "@/lib/cases";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = findPost((await params).slug);
  if (!p) return {};
  const title = `${p.title} ${p.accent}`;
  return { title, description: p.lede, openGraph: { type: "article", title, description: p.lede, url: `/blog/${p.slug}` } };
}

export default async function PostPage({ params }: Props) {
  const p = findPost((await params).slug);
  if (!p) notFound();
  const from = findCase(p.from)!;
  const i = posts.indexOf(p);
  const next = [1, 2].map((d) => posts[(i + d) % posts.length]);
  return (
    <main id="main">
      <div className="read" aria-hidden="true" />
      <header className="po-h" data-sec="Blog" data-line={p.topic}>
        <div>
          <p className="po-m rv">
            <Link className="chip" href="/blog">← All notes</Link>
            <span className="tag">{p.topic}</span>
            {p.date && <time dateTime={p.date}>{new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>}
            <span>{minutes(p)} min read</span>
          </p>
          <h1 className="rv d1">{p.title} <span className="srf hl">{p.accent}.</span></h1>
          <p className="cs-lede rv d2">{p.lede}</p>
        </div>
        <DotGlyph name={p.glyph} />
      </header>
      <div className="cs-body">
        <aside className="cs-side">
          <Toc items={p.sections.map((s) => ({ id: sectionId(s.heading), label: s.heading }))} />
        </aside>
        <div style={{ minWidth: 0 }}>
          <Blocks sections={p.sections} />
          <p style={{ margin: "clamp(40px, 5vw, 64px) 0 0" }}>
            <Link className="btn ink" href={`/work/${from.slug}`}>The system behind this: {from.name} <span className="ar">→</span></Link>
          </p>
        </div>
      </div>
      <section className="next" aria-labelledby="next-h">
        <h2 className="h2" id="next-h">More <span className="srf">notes.</span></h2>
        <PostList posts={next} />
      </section>
    </main>
  );
}

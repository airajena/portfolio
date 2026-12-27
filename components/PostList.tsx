import Link from "next/link";
import DotGlyph from "@/components/DotGlyph";
import { minutes, type Post } from "@/lib/blog";

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="pr">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`} data-cur="Read">
            <DotGlyph name={p.glyph} />
            <span>
              <b>{p.title} <span className="srf">{p.accent}.</span></b>
              <span className="pr-l">{p.lede}</span>
            </span>
            <span className="pr-m"><span className="tag">{p.topic}</span>{minutes(p)} min read</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

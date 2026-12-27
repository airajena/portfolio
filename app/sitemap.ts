import type { MetadataRoute } from "next";
import { posts } from "@/lib/blog";
import { cases } from "@/lib/cases";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/work", "/blog", "/about", "/contact", ...cases.map((c) => `/work/${c.slug}`), ...posts.map((p) => `/blog/${p.slug}`)].map((p) => ({ url: site.url + p }));
}

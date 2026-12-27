import type { GlyphName } from "@/lib/glyphs";

const gh = (repo: string) => `https://github.com/airajena/${repo}`;

/** Small builds, for fun. Each opens its repo. */
export const fun: { title: string; href: string; line: string; stack: string[]; glyph: GlyphName }[] = [
  { title: "LeetFut", href: gh("leetfut"), line: "Your LeetCode stats, turned into a World-Cup-style player card.", stack: ["Next.js", "Redis", "Tailwind"], glyph: "bang" },
  { title: "MindSnap Trainer", href: gh("mindsnaptrainer"), line: "A grid flashes a pattern, you rebuild it from memory.", stack: ["Next.js", "TypeScript", "Zustand"], glyph: "smile" },
  { title: "Scalable chat", href: gh("scalable-chat-app"), line: "Real-time chat that scales out with Socket.IO, Redis and Kafka.", stack: ["Socket.IO", "Kafka", "PostgreSQL"], glyph: "prompt" },
  { title: "Chum", href: gh("chumv1"), line: "Zoom-style video meetings in the browser.", stack: ["Next.js", "Stream", "Clerk"], glyph: "info" },
  { title: "GreedyQ", href: gh("GreedyQ"), line: "A Q&A platform for developers and students.", stack: ["Next.js 14", "MongoDB", "Clerk"], glyph: "query" },
  { title: "Shree Maa care", href: gh("shreemaa-mother-and-child-care"), line: "A website for a mother and child care clinic.", stack: ["Next.js", "shadcn/ui"], glyph: "semi" },
];

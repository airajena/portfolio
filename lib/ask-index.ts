import { about } from "@/lib/about";
import { posts } from "@/lib/blog";
import { cases, type CaseSection } from "@/lib/cases";
import type { Passage } from "@/lib/ask";

// Builds the passages Ping searches. Runs at build time (app/ask.json), so the
// browser only downloads the text when someone opens the chat.

const plain = (s: string) => s.replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function sectionText(s: CaseSection) {
  return plain(
    s.blocks
      .flatMap((b) => {
        if ("p" in b) return [b.p];
        if ("callout" in b) return [b.callout];
        if ("list" in b) return b.list;
        if ("steps" in b) return b.steps.map((x) => `${x.title}: ${x.detail}`);
        if ("decisions" in b) return b.decisions.map((d) => `${d.title}. ${d.why}`);
        if ("metrics" in b) return b.metrics.map((m) => `${m.value} ${m.label}.`);
        return [];
      })
      .join(" "),
  );
}

export function buildIndex(): Passage[] {
  return [
    ...cases.flatMap((c) => [
      { t: c.name, h: "Overview", x: `${plain(c.lede)} Built with ${c.stack.join(", ")}.`, u: `/work/${c.slug}` },
      ...c.sections.map((s) => ({ t: c.name, h: s.heading, x: sectionText(s), u: `/work/${c.slug}#${sectionId(s.heading)}` })),
    ]),
    ...posts.flatMap((p) => [
      { t: `${p.title} ${p.accent}`, h: "Blog", x: p.lede, u: `/blog/${p.slug}` },
      ...p.sections.map((s) => ({ t: `${p.title} ${p.accent}`, h: s.heading, x: sectionText(s), u: `/blog/${p.slug}#${sectionId(s.heading)}` })),
    ]),
    ...about.experience.map((e) => ({ t: `${e.role}, ${e.company}`, h: e.period, x: e.points.join(" "), u: "/about#path" })),
    { t: "Skills", h: "Stack", x: about.skills.map((s) => `${s.group}: ${s.items.join(", ")}.`).join(" "), u: "/about#stack" },
    { t: "Certifications", h: "About", x: about.certifications.map((c) => `${c.name}, ${c.issuer}.`).join(" "), u: "/about#recognition" },
    { t: "Achievements", h: "About", x: about.achievements.map((a) => `${a.title}: ${a.detail}`).join(" "), u: "/about#recognition" },
    { t: "About Aira", h: "Story", x: about.story.paragraphs.join(" "), u: "/about" },
  ].filter((p) => p.x.length > 0);
}

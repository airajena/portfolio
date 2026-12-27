// Ping's brain: BM25 retrieval over the text published on this site. It quotes
// and links; it never generates, so it cannot make anything up.

import { site } from "@/lib/site";

/** t: page title, h: section heading, x: text, u: url */
export type Passage = { t: string; h: string; x: string; u: string };
export type Answer = { text: string; links: { label: string; href: string }[] };

const STOP = new Set(
  "a an and are as at be been but by can did do does for from had has have he her him his how i in is it its me my of on or our she so tell that the their them they this to up us was we were what when where which who why will with work worked works you your about aira jena airas build built make made use used uses using know ever any more explain describe project projects experience experienced good familiar knowledge".split(" "),
);

const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ies|ed|es|s)$/, "") : w);
export const tokens = (s: string) =>
  (s.toLowerCase().match(/[a-z0-9+#.]*[a-z0-9+#]/g) ?? []).filter((w) => !STOP.has(w)).map(stem);

const canned: { when: RegExp; answer: Answer }[] = [
  {
    when: /^(hi|hey|hello|yo|sup|namaste)\b/i,
    answer: { text: "Hello. Ask me about a project, a tool or a decision, and I’ll quote the page it’s on.", links: [{ label: "See the work", href: "/work" }] },
  },
  {
    when: /\b(e-?mail|contact|reach|hir(e|ing)|availab\w*|open to|freelance|recruit\w*|salary|notice|location|relocat\w*|on-?site|remote)\b|\bwhere\b.*\b(based|live|located)\b/i,
    answer: { text: `${site.status}. ${site.base}. The best way in is email: ${site.email}. Aira replies personally.`, links: [{ label: "Write a message", href: "/contact" }] },
  },
  {
    when: /\b(resume|résumé|cv)\b/i,
    answer: { text: "The resume is one PDF. The case studies have the detail behind it.", links: [{ label: "Open the resume", href: site.resume }] },
  },
  {
    when: /\b(are you|you) (an? )?(ai|llm|gpt|bot|real|human|rag)\b|how do you work|what are you/i,
    answer: {
      text: "I’m retrieval without the generation. I search the text on this site with BM25, in your browser, and quote the best match. If it isn’t published here, I say so.",
      links: [],
    },
  },
  {
    when: /\b(who is|who's|about) (aira|he|she|they|this)\b|^who\b/i,
    answer: {
      text: "Aira Jena is a backend engineer: SDE-I at BLG Technologies and a Google Summer of Code 2026 contributor at Apache Fineract, working mostly in Go, Java and Python.",
      links: [{ label: "Read the story", href: "/about" }],
    },
  },
];

const miss: Answer = {
  text: "I can’t find that on this site, and I don’t guess. Aira can answer it, though.",
  links: [{ label: "Ask Aira", href: "/contact" }],
};

export function search(query: string, passages: Passage[], limit = 3): Passage[] {
  const terms = [...new Set(tokens(query))];
  if (!terms.length) return [];
  const docs = passages.map((p) => ({ p, title: tokens(`${p.t} ${p.h}`), body: tokens(p.x) }));
  const avg = docs.reduce((n, d) => n + d.body.length, 0) / docs.length;
  const idf = new Map(
    terms.map((t) => {
      const n = docs.filter((d) => d.body.includes(t) || d.title.includes(t)).length;
      return [t, n ? Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)) : 0];
    }),
  );
  // Words the site never uses still count against a match.
  const unknown = Math.log(1 + docs.length);
  const total = terms.reduce((n, t) => n + (idf.get(t) || unknown), 0);

  return docs
    .map(({ p, title, body }) => {
      let score = 0;
      let seen = 0;
      for (const t of terms) {
        const f = body.filter((w) => w === t).length + 3 * title.filter((w) => w === t).length;
        if (!f) continue;
        const w = idf.get(t)!;
        seen += w;
        score += (w * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * body.length) / avg));
      }
      return { p, score: score * (seen / total), covered: seen / total };
    })
    .filter((r) => r.covered >= 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.p);
}

/** The two neighbouring sentences that share the most words with the question. */
function quote(text: string, query: string) {
  const sentences = text.match(/[^.!?]+(?:\.(?=\S)[^.!?]*)*[.!?]*\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const terms = new Set(tokens(query));
  let best = 0;
  let top = -1;
  sentences.forEach((s, i) => {
    const hits = new Set(tokens(s).filter((w) => terms.has(w))).size;
    if (hits > top) [top, best] = [hits, i];
  });
  const picked = sentences.slice(best, best + 2).join(" ");
  return picked.length > 320 ? sentences[best] : picked;
}

export function answer(query: string, passages: Passage[]): Answer {
  const known = canned.find((c) => c.when.test(query.trim()));
  if (known) return known.answer;
  const hits = search(query, passages);
  if (!hits.length) return miss;
  const seen = new Set<string>();
  return {
    text: quote(hits[0].x, query),
    links: hits
      .filter((h) => !seen.has(h.t) && seen.add(h.t))
      .slice(0, 2)
      .map((h) => ({ label: h.t, href: h.u })),
  };
}

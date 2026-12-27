import type { CaseStudy } from "@/lib/cases";

// How each case study looks as a card: colour, the big figure and the one-line story.
// Anything not listed falls back to the case's own metric and card text.

export type Tone = "blue" | "yellow" | "white" | "primary" | "dark" | "green";
type Look = { tone: Tone; fig?: string; unit?: string; line: string; org?: string };

const looks: Record<string, Look> = {
  arthamatrix: { tone: "blue", fig: "21s → 0.5s", line: "A balance sheet people waited for, until the queries stopped waiting for each other." },
  "gail-samuhika-portal": { tone: "yellow", fig: "28 JVs", line: "One portal where joint ventures report, get approved and get compared.", org: "GAIL (India)" },
  "barc-procurement-platform": { tone: "white", fig: "2MB → 15KB", line: "A procurement list that froze the browser now opens in 1.5 seconds." },
  "tender-intelligence-system": { tone: "primary", fig: "200×", line: "Reads every new tender by morning, and keeps the ones worth bidding on." },
  "blg-aws-infrastructure": { tone: "green", fig: "50+", unit: "resources", line: "Hand-built AWS servers, brought under Terraform with no downtime." },
  "fineract-business-intelligence": { tone: "yellow", fig: "21 PRs", line: "Apache Fineract had no analytics layer. Now it has one, tested end to end." },
  "fineract-chat-archive": { tone: "white", fig: "173", unit: "daily pages", line: "Years of community chat, searchable on the open web." },
  "apache-fineract-core": { tone: "primary", fig: "22 PRs", line: "Merged into a core banking system, and shipped in release 1.15.0." },
  "eclipse-sw360-and-shenyu": { tone: "blue", fig: "12 PRs", line: "Faster licence lookups, and fewer leaks in an API gateway." },
  hexride: { tone: "white", fig: "8", unit: "services", line: "Matching riders to drivers, exactly once, on a map made of hexagons." },
  velocityx: { tone: "blue", fig: "DR = CR", line: "A wallet backend where every rupee is written down twice." },
  "multi-threaded-web-server": { tone: "dark", fig: "0", unit: "frameworks", line: "A web server built without Java’s concurrency library." },
  "job-application-microservices": { tone: "yellow", fig: "13", unit: "containers", line: "Jobs, companies and reviews, as three services that can fail alone." },
};

export function look(c: CaseStudy): Required<Look> {
  const l = looks[c.slug];
  return {
    tone: l?.tone ?? "white",
    fig: l?.fig ?? c.metric.value,
    unit: l?.unit ?? "",
    line: l?.line ?? c.card,
    org: l?.org ?? c.work?.client ?? c.work?.company ?? c.oss?.org ?? "Personal project",
  };
}

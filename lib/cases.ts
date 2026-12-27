// Case studies at /projects/<slug>. Types live here; the content lives in
// lib/cases/{work,personal,oss}.ts. Inline text supports **bold**, `code` and
// [links](https://...).

export type Tone = "accent" | "store" | "ext";

export type Diagram = {
  nodes: { id: string; label: string; sub?: string; col: number; row: number; tone?: Tone }[];
  edges: [from: string, to: string][];
  caption: string;
};

export type Decision = { title: string; why: string; tradeoff: string };

export type CaseBlock =
  | { p: string }
  | { callout: string }
  | { list: string[] }
  | { code: { file: string; lang: "go" | "java" | "sql" | "yaml" | "python" | "hcl" | "js" | "ts" | "csharp"; code: string; note?: string } }
  | { diagram: Diagram }
  | { decisions: Decision[] }
  | { metrics: { value: string; label: string }[] }
  | { steps: { title: string; detail: string }[] };

export type CaseSection = { heading: string; blocks: CaseBlock[] };

/** A before/after bar in the results strip. `lower` means smaller is better. */
export type Result = { label: string; before: number; after: number; unit: string; better: "lower" | "higher"; display?: [string, string] };

/** Card in "Shipped at startups" on /projects. */
export type WorkCard = {
  company: string;
  /** Who it was built for, when that is a client. */
  client?: string;
  period: string;
  badge?: string;
  summary: string;
  shipped?: { name: string; detail: string }[];
  stats?: { value: string; label: string }[];
  shots: { src?: string; label: string }[];
  caption: string;
  hue: number;
};

/** Strip in "Open source" on /projects: what they wanted, what I made, what happened. */
export type OssStrip = {
  org: string;
  repo: string;
  since: string;
  wanted: string;
  made: string;
  deliverables: string[];
  result: { value: string; label: string };
  stats: { value: string; label: string }[];
  prs: { title: string; number?: string; href: string; state: "merged" | "open" | "closed" | "authored" }[];
};

export type CaseStudy = {
  slug: string;
  name: string;
  kind: "Work" | "Open source" | "Personal";
  work?: WorkCard;
  oss?: OssStrip;
  year: string;
  role: string;
  timeline: string;
  /** Rendered as "{0} {1}." with the second half underlined. */
  headline: [string, string];
  lede: string;
  /** One line for the card on /projects. */
  card: string;
  /** Big text on the card thumbnail and the dark hero card. */
  metric: { value: string; label: string };
  stickers: { label: string; value: string }[];
  results: Result[];
  stack: string[];
  links: { label: string; href: string }[];
  sections: CaseSection[];
};

import { workCases } from "./cases/work";
import { personalCases } from "./cases/personal";
import { ossCases } from "./cases/oss";

export const cases: CaseStudy[] = [...workCases, ...personalCases, ...ossCases];

export const findCase = (slug: string) => cases.find((c) => c.slug === slug);

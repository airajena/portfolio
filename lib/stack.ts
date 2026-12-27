import { about } from "@/lib/about";
import { cases } from "@/lib/cases";
import { fun } from "@/lib/fun";

export type Use = { name: string; href: string; note: string };
export type Tool = { name: string; main: boolean; uses: Use[] };

// Named as the main stack in the story on /about.
const MAIN = new Set(["Java", "Go", "Spring Boot", "Kafka", "PostgreSQL", "AWS", "Docker", "Kubernetes"]);

// Used in a case study under another name than the one in its stack list.
const ALSO: Record<string, string[]> = {
  SQL: ["arthamatrix", "fineract-business-intelligence"],
  Flask: ["arthamatrix", "tender-intelligence-system"],
  JavaScript: ["barc-procurement-platform"],
  "REST APIs": ["arthamatrix", "eclipse-sw360-and-shenyu"],
};

/** "Java" matches "Java 21"; "AWS" matches "AWS S3". */
const has = (stack: string[], tool: string) => stack.some((s) => s === tool || s.startsWith(`${tool} `));

/** Every skill with the projects on this site that list it. */
export const stack: { group: string; tools: Tool[] }[] = about.skills.map((g) => ({
  group: g.group,
  tools: g.items.map((name) => ({
    name,
    main: MAIN.has(name),
    uses: [
      ...cases.filter((c) => has(c.stack, name) || ALSO[name]?.includes(c.slug)).map((c) => ({ name: c.name, href: `/work/${c.slug}`, note: c.kind === "Work" ? "Company" : c.kind })),
      ...fun.filter((f) => has(f.stack, name)).map((f) => ({ name: f.title, href: f.href, note: "For fun" })),
    ],
  })),
}));

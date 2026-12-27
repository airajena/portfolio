// Name, links and the short lines the shell (header, island, footer) needs.

export const site = {
  name: "Aira Jena",
  first: "Aira",
  last: "Jena",
  url: "https://www.airajena.in",
  title: "Aira Jena, Backend Engineer",
  tagline: "Backend engineer building fast, correct financial systems.",
  email: "airajena.work@gmail.com",
  resume: "/Aira_Jena_Resume.pdf",
  status: "Open to full-time, remote or onsite, worldwide",
  base: "Based in India",
  now: "SDE-I at BLG Technologies, and building Apache Fineract’s BI stack.",
  nav: [
    { label: "Work", href: "/work" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  social: [
    { label: "GitHub", href: "https://github.com/airajena" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aira-jena/" },
    { label: "X", href: "https://twitter.com/Oxaira" },
  ],
} as const;

/** The line at the foot of the hero: a git log of the path so far. `at` is months since Feb 2025. */
export const log: { at: number; month: string; line: string; href: string }[] = [
  { at: 0, month: "Feb 2025", line: "Joined BLG Technologies, backend and infrastructure", href: "/work/blg-aws-infrastructure" },
  { at: 6, month: "Aug 2025", line: "Moved to AI and full stack: tender intelligence", href: "/work/tender-intelligence-system" },
  { at: 10, month: "Dec 2025", line: "Started contributing to Apache Fineract", href: "/work/apache-fineract-core" },
  { at: 11, month: "Jan 2026", line: "First changes to Eclipse SW360", href: "/work/eclipse-sw360-and-shenyu" },
  { at: 12, month: "Feb 2026", line: "SDE-I at BLG Technologies", href: "/work/gail-samuhika-portal" },
  { at: 15, month: "May 2026", line: "Google Summer of Code at Apache Fineract", href: "/work/fineract-business-intelligence" },
  { at: 16, month: "Jun 2026", line: "ArthaMatrix launched", href: "/work/arthamatrix" },
];

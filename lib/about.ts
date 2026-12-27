// Content for /about. Where sources disagreed, the more conservative figure is used.

export const about = {
  hero: {
    kicker: "About",
    headline: ["Hi, I'm Aira.", "I make backends fast and correct."],
    sub: "A backend engineer at BLG Technologies, working remotely, and a Google Summer of Code 2026 contributor at Apache Fineract. I like finding out why systems behave the way they do, where they break under load, and how to build them better.",
    photo: "/about/aira.webp",
    stickers: [
      { label: "Now", value: "SDE-I" },
      { label: "Open source", value: "GSoC '26" },
      { label: "LeetCode peak", value: "2058" },
    ],
  },
  numbers: [
    { value: "70", label: "Merged PRs in Apache, Mifos and Eclipse" },
    { value: "97%", label: "Faster financial reporting API" },
    { value: "2058", label: "Peak LeetCode rating, Knight (top 2%)" },
    { value: "3", label: "Oracle certifications" },
  ],
  story: {
    title: "The short version",
    paragraphs: [
      "I build the parts of software that nobody sees until they break: the queries, queues, caches and pipelines that decide whether a page loads in half a second or twenty.",
      "Most of my work is financial and public-sector software. I took a statement-generation API from 21 seconds to 500 milliseconds, moved a company's AWS estate into Terraform, and built reporting and approval systems for clients like GAIL.",
      "In the open, I built Apache Fineract's business intelligence stack as a Google Summer of Code 2026 contributor, and my changes to Fineract core shipped in release 1.15.0.",
      "My main stack is Java, Go, Spring Boot, Kafka, PostgreSQL, AWS, Docker and Kubernetes.",
    ],
  },
  experience: [
    {
      period: "Feb 2026 – now",
      role: "Software Development Engineer I",
      company: "BLG Technologies",
      where: "Remote, full time",
      points: [
        "Financial reporting API from 21s to 500ms with goroutine fan-out, materialized snapshots and per-risk TTL caches.",
        "Offline licensing with signed tokens and machine binding, and an LLM ledger classifier whose output is checked in code.",
        "Tally import rewritten as set-based Postgres inserts: one round-trip per batch.",
      ],
      href: "/work/arthamatrix",
    },
    {
      period: "Aug 2025 – Feb 2026",
      role: "SDE Intern, AI and full stack",
      company: "BLG Technologies",
      where: "Remote",
      points: [
        "A tender intelligence pipeline: authenticated fetch, a 10+ rule eligibility engine and a relevance model.",
        "A Flask dashboard with role-based access for the bid team, and a scheduled event service with an S3-backed tracker.",
      ],
      href: "/work/tender-intelligence-system",
    },
    {
      period: "Feb 2025 – Aug 2025",
      role: "SDE Intern, backend and infrastructure",
      company: "BLG Technologies",
      where: "Remote",
      points: [
        "Multi-region AWS brought under Terraform: five modules, 50+ resources.",
        "Lambda and EventBridge automation for EC2 schedules and cleanup; CI/CD with CodeBuild and CodePipeline.",
      ],
      href: "/work/blg-aws-infrastructure",
    },
    {
      period: "May 2026 – now",
      role: "Google Summer of Code contributor",
      company: "Apache Fineract",
      where: "Open source",
      points: [
        "Built Fineract's business intelligence stack: extractor, 20 dbt models and Superset dashboards with row-level security. 21 PRs merged.",
      ],
      href: "/work/fineract-business-intelligence",
    },
    {
      period: "Dec 2025 – now",
      role: "Open-source contributor",
      company: "Apache Fineract, Mifos, Eclipse, Apache ShenYu",
      where: "Open source",
      points: [
        "22 PRs in Fineract core shipped in 1.15.0; the community chat archive; the Fineract website's move to Hugo.",
      ],
      href: "/work/apache-fineract-core",
    },
  ],
  achievements: [
    { value: "Knight", title: "LeetCode Knight", detail: "Top 2%, peak contest rating 2058." },
    { value: "Finalist", title: "Smart Odisha Hackathon", detail: "National finalist." },
    { value: "Semi-final", title: "Flipkart Grid & Tata Imagination Challenge", detail: "National semi-finalist in both." },
    { value: "Selected", title: "Buildspace S3", detail: "Selected for season 3 of the builders' program." },
  ],
  certifications: [
    { name: "OCI Developer Professional", issuer: "Oracle", note: "Oracle Certified Professional" },
    { name: "OCI DevOps Professional", issuer: "Oracle", note: "Oracle Certified Professional" },
    { name: "Agentic AI Foundations Associate", issuer: "Oracle", note: "Oracle Certified Associate" },
  ],
  skills: [
    { group: "Languages", items: ["Java", "Go", "Python", "SQL", "JavaScript", "Bash"] },
    { group: "Backend", items: ["Spring Boot", "Spring Cloud", "Spring Security", "Hibernate", "Flask", "REST APIs"] },
    { group: "Distributed & data", items: ["Kafka", "RabbitMQ", "Resilience4j", "dbt", "Apache Superset"] },
    { group: "Databases", items: ["PostgreSQL", "Redis", "MySQL", "MongoDB", "Oracle"] },
    { group: "Cloud & DevOps", items: ["AWS", "Terraform", "Docker", "Kubernetes", "GitHub Actions", "Jenkins"] },
    { group: "Observability", items: ["Prometheus", "Grafana", "ELK", "Zipkin", "Micrometer"] },
    { group: "AI", items: ["pydantic-ai", "OpenAI API", "Structured outputs", "scikit-learn"] },
  ],
  // Real words from maintainers, each linked to the pull request it came from.
  testimonials: [
    {
      quote: "After removing the prereqs for axe or htmlhint the fineract-site Docker image went from 1.28GB to 255MB for me. Nice",
      name: "meonkeys",
      role: "Maintainer, Apache Fineract",
      context: "Reviewing the Fineract website's move to Hugo",
      href: "https://github.com/apache/fineract-site/pull/53",
    },
    {
      quote: "I'm going to do a traditional merge, not squash -- I like preserving these incremental commits for posterity",
      name: "meonkeys",
      role: "Maintainer, Apache Fineract",
      context: "Merging the chat archive MVP",
      href: "https://github.com/apache/fineract-chat-archive/pull/8",
    },
    {
      quote: "A nice to have might be an updated README.md. Besides that, LGTM.",
      name: "paultofunmi",
      role: "Reviewer, Apache Fineract BI",
      context: "Reviewing the BI extractor",
      href: "https://github.com/apache/fineract-business-intelligence/pull/7",
    },
  ],
};

export const contact = {
  hero: {
    kicker: "Contact",
    headline: ["Let's talk about", "your backend."],
    sub: "Hiring, building something, or working on open source? Pick who you are and you'll get a message ready to send. I reply to every one myself.",
  },
  personas: [
    {
      label: "Recruiter",
      line: "Hiring for a backend role.",
      subject: "A backend role",
      message:
        "Hi Aira, I'm hiring for a [role] at [company]. It's [remote / location], and the team works on [what]. Could we set up a call next week?",
      get: [
        "Resume and the case studies most relevant to your role",
        "Availability, notice period and time-zone overlap",
        "A reply within a day",
      ],
      cta: { label: "See what I've built", href: "/work" },
      thumb: "build",
    },
    {
      label: "Founder",
      line: "Need something built.",
      subject: "A project",
      message:
        "Hi Aira, I'm building [product] for [users], and I need [the backend / an API / a data pipeline] by [date]. Could you help?",
      get: [
        "A short reply on whether I'm the right fit",
        "The closest thing I've shipped, with numbers",
        "A rough plan for the first version",
      ],
      cta: { label: "Read the case studies", href: "/work#company" },
      thumb: "build",
    },
    {
      label: "Maintainer",
      line: "Collaborate on open source.",
      subject: "Open source",
      message: "Hi Aira, I maintain [project]. We could use help with [issue or area]. Would you be interested?",
      get: [
        "Someone who reads the contributor guide first",
        "Small, reviewable pull requests with tests",
        "Follow-through after the merge",
      ],
      cta: { label: "See my open-source work", href: "/work#open-source" },
      thumb: "learn",
    },
    {
      label: "Student",
      line: "Ask about backend, GSoC or interviews.",
      subject: "A question",
      message: "Hi Aira, I'm a student working on [what]. I wanted to ask about [GSoC / backend roles / a project].",
      get: ["An honest answer, even if it's short", "Links to what helped me", "Pointers to the right people"],
      cta: { label: "Read what I've written", href: "/blog" },
      thumb: "learn",
    },
  ],
  channels: [
    {
      group: "Write",
      items: [
        { tag: "MAIL", label: "airajena.work@gmail.com", sub: "Best way to reach me", href: "mailto:airajena.work@gmail.com" },
        { tag: "DM", label: "LinkedIn", sub: "/in/aira-jena", href: "https://www.linkedin.com/in/aira-jena/" },
      ],
    },
    {
      group: "Code",
      items: [
        { tag: "GIT", label: "GitHub", sub: "@airajena", href: "https://github.com/airajena" },
        { tag: "OSS", label: "Fineract BI", sub: "My GSoC 2026 project", href: "https://github.com/apache/fineract-business-intelligence" },
      ],
    },
    {
      group: "Read",
      items: [
        { tag: "WEB", label: "Case studies", sub: "What I've shipped", href: "/work" },
        { tag: "WEB", label: "About", sub: "Experience and skills", href: "/about" },
      ],
    },
    {
      group: "Follow",
      items: [{ tag: "X", label: "@Oxaira", sub: "Occasional posts", href: "https://twitter.com/Oxaira" }],
    },
  ],
};

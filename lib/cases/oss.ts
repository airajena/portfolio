import type { CaseStudy } from "@/lib/cases";

// Open-source work, verified against GitHub (PR numbers, merge state, line counts,
// maintainer comments).

const fbi = (n: number) => `https://github.com/apache/fineract-business-intelligence/pull/${n}`;
const fca = (n: number) => `https://github.com/apache/fineract-chat-archive/pull/${n}`;
const mca = (n: number) => `https://github.com/mifos/chat-archive/pull/${n}`;
const fin = (n: number) => `https://github.com/apache/fineract/pull/${n}`;
const site = (n: number) => `https://github.com/apache/fineract-site/pull/${n}`;
const sw = (n: number) => `https://github.com/eclipse-sw360/sw360/pull/${n}`;
const shenyu = (n: number) => `https://github.com/apache/shenyu/pull/${n}`;

export const ossCases: CaseStudy[] = [
  {
    slug: "fineract-business-intelligence",
    name: "Fineract BI",
    kind: "Open source",
    year: "2026",
    role: "Google Summer of Code contributor",
    timeline: "GSoC 2026, Apache Fineract",
    headline: ["Apache Fineract had no analytics layer.", "Now it has one, tested end to end"],
    lede: "Apache Fineract runs lending and savings for microfinance institutions around the world, but it had no business intelligence layer: every institution wrote its own SQL against the live database. As a Google Summer of Code 2026 contributor I built a read-only BI stack for it, from extraction to dashboards, and wrote essentially all of its application code.",
    card: "A read-only BI stack for Apache Fineract: Python extractor, layered dbt models and Superset dashboards with row-level security.",
    metric: { value: "21", label: "merged PRs" },
    stickers: [
      { label: "Lines merged", value: "+14.9K" },
      { label: "dbt models", value: "20" },
      { label: "Dashboards", value: "3" },
    ],
    results: [],
    stack: ["Python", "dbt", "PostgreSQL", "Apache Superset", "Docker", "GitHub Actions"],
    links: [
      { label: "Repository", href: "https://github.com/apache/fineract-business-intelligence" },
      { label: "Project docs", href: "https://airajena.github.io/fineract-bi-gsoc-2026/" },
    ],
    oss: {
      org: "Apache Fineract",
      repo: "https://github.com/apache/fineract-business-intelligence",
      since: "GSoC 2026",
      wanted: "An analytics layer for Fineract, so institutions stop re-implementing portfolio-at-risk and NPA reports against their live database.",
      made: "The whole stack: a read-only Python extractor, 20 dbt models from raw to marts, three Superset dashboards with per-office security, tests and CI.",
      deliverables: ["Extractor", "dbt models", "Superset dashboards", "RLS", "CI"],
      result: { value: "21", label: "PRs merged" },
      stats: [
        { value: "+14.9K", label: "Lines" },
        { value: "20", label: "dbt models" },
        { value: "3", label: "Dashboards" },
      ],
      prs: [
        { title: "Add Python ELT extractor with dependency compliance checks", number: "#7", href: fbi(7), state: "merged" },
        { title: "Add transformation layer using dbt core", number: "#14", href: fbi(14), state: "merged" },
        { title: "Add Apache Superset visualization layer", number: "#17", href: fbi(17), state: "merged" },
        { title: "Add repayment behaviour dashboard", number: "#44", href: fbi(44), state: "merged" },
        { title: "Fix RLS fail-open, PAR misclassification and extractor atomicity", number: "#63", href: fbi(63), state: "merged" },
        { title: "Add RLS isolation tests for Superset datasets", number: "#52", href: fbi(52), state: "merged" },
        { title: "Kafka CDC engine, control plane and Airflow orchestration", number: "#102", href: fbi(102), state: "open" },
      ],
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "Before this project, Fineract had no dedicated analytics layer. An institution that wanted to know its **portfolio at risk** wrote ad-hoc SQL against the production database, or built custom reporting, and re-implemented PAR bands, NPA classification and delinquency buckets along the way." },
          { callout: "**Goal:** a standalone BI stack that only ever reads from Fineract, models the lending data once, correctly, and shows each user only the offices they are allowed to see." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          { p: "Four containers. The extractor polls Fineract through read-only views, the warehouse holds layered schemas, dbt builds the models, and Superset serves dashboards on top." },
          {
            diagram: {
              nodes: [
                { id: "fin", label: "Fineract DB", sub: "read-only views", col: 0, row: 1, tone: "ext" },
                { id: "ext", label: "Extractor", sub: "watermark polling", col: 1, row: 1, tone: "accent" },
                { id: "raw", label: "raw", sub: "warehouse", col: 2, row: 0, tone: "store" },
                { id: "stg", label: "staging", sub: "PII reduced", col: 2, row: 2 },
                { id: "core", label: "dims & facts", sub: "dbt", col: 3, row: 0 },
                { id: "marts", label: "marts", sub: "PAR, NPA", col: 3, row: 2 },
                { id: "sup", label: "Superset", sub: "per-office RLS", col: 4, row: 1, tone: "store" },
              ],
              edges: [
                ["fin", "ext"],
                ["ext", "raw"],
                ["raw", "stg"],
                ["stg", "core"],
                ["core", "marts"],
                ["marts", "sup"],
              ],
              caption: "Extract, then dbt build, then refresh dashboards, every hour. A failed extract or model build stops the run before anything stale is shown.",
            },
          },
          {
            steps: [
              { title: "Backfill", detail: "Copy history once, table by table." },
              { title: "Incremental", detail: "Every hour, pull only rows changed since each table's watermark." },
              { title: "Reconcile", detail: "Find rows deleted in Fineract and remove them from the warehouse." },
            ],
          },
        ],
      },
      {
        heading: "Modelling the loans",
        blocks: [
          { p: "Twenty dbt models in layers: 8 staging, 1 intermediate, 6 dimensions, 2 facts and 3 marts. The intermediate model computes **days past due** from the actual repayment schedule, and every PAR flag and band is derived from that one number." },
          {
            code: {
              file: "dbt/models/intermediate/int_loan_delinquency_status.sql",
              lang: "sql",
              note: "From the merged code.",
              code: `case
    when coalesce(dpd.days_past_due, 0) = 0 then 'Performing'
    when coalesce(dpd.days_past_due, 0) < 30 then 'Watch-list'
    when coalesce(dpd.days_past_due, 0) < 60 then 'PAR 30-59'
    when coalesce(dpd.days_past_due, 0) < 90 then 'PAR 60-89'
    else 'PAR 90+'
end as standard_par_band,
coalesce(dpd.days_past_due, 0) >= 30 as is_par_30,
coalesce(dpd.days_past_due, 0) >= 60 as is_par_60,
coalesce(dpd.days_past_due, 0) >= 90 as is_par_90,
coalesce(dpd.days_past_due, 0) > 0
and coalesce(dpd.days_past_due, 0) < 30 as is_watch_list`,
            },
          },
          { p: "Client identity is reduced in staging to a hash and an age band, so dashboards never carry names." },
        ],
      },
      {
        heading: "Security that fails closed",
        blocks: [
          { p: "Admins see every office; branch managers see only their own. Each dashboard reads from a secured dataset that checks the signed-in user against a mapping table. An empty username sees nothing, and the username is escaped before it reaches SQL." },
          {
            code: {
              file: "superset/datasets/delinquency_par_secure_latest.sql",
              lang: "sql",
              note: "From the merged code; the latest-snapshot subquery is omitted.",
              code: `{% set username = (current_username() or '') | replace("'", "''") %}
select *
from analytics.mart_delinquency_par
where (
    '{{ username }}' != ''
    and (
        exists (
            select 1
            from meta.user_office_mapping uom
            where uom.username = '{{ username }}'
              and uom.role_name = 'ADMIN'
        )
        or office_id in (
            select office_id
            from meta.user_office_mapping
            where username = '{{ username }}'
              and office_id is not null
        )
    )
)`,
            },
          },
          { p: "That shape came out of my own audit of the project. One pull request fixed everything it found:" },
          {
            list: [
              "Row-level security **failed open** to admin when the username was empty, and the username could inject SQL.",
              "Historical balances were copied across every date instead of being reconstructed.",
              "PAR bands followed bucket configuration instead of real days past due.",
              "The extractor committed mid-run, and deletes never reached the warehouse (now handled by reconcile mode).",
            ],
          },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "Watermark polling, not log-based CDC, first",
                why: "It works with any stock Fineract install: no database plugins, no replication slots for small IT teams to manage.",
                tradeoff: "Polling misses hard deletes, hence the separate reconcile mode, and data is up to an hour old.",
              },
              {
                title: "Read-only by construction",
                why: "The extractor connects through views with a reader role, and dashboards use another read-only role. Neither can write to anything that matters.",
                tradeoff: "Every new source table needs a view added by the bootstrap step.",
              },
              {
                title: "Security in the BI layer, tested like code",
                why: "One set of dashboards serves every role; isolation tests prove a branch manager can't see another office.",
                tradeoff: "Database-native row policies are not used yet, and that gap is documented.",
              },
            ],
          },
        ],
      },
      {
        heading: "What happened",
        blocks: [
          {
            metrics: [
              { value: "21", label: "pull requests merged" },
              { value: "+14.9K", label: "lines merged" },
              { value: "3", label: "dashboards: health, PAR, repayment" },
            ],
          },
          { p: "Every pull request was reviewed and merged by the project's mentor, and CI runs CodeQL, license and Apache release checks on every change. The next step is already open as **PR #102**: Kafka-based change data capture with a shadow-then-cutover feature flag, and Airflow orchestrating from outside the data path." },
        ],
      },
    ],
  },
  {
    slug: "fineract-chat-archive",
    name: "Fineract chat archive",
    kind: "Open source",
    year: "2026",
    role: "Contributor",
    timeline: "Apache Fineract and Mifos",
    headline: ["Years of community chat,", "searchable on the open web"],
    lede: "The Fineract community's Slack history was invisible to search engines and lost to anyone outside the workspace. I built the tool that archives every public message into a static, indexable website. It still publishes a new page every day.",
    card: "Archives the Fineract Slack into a static, searchable website, published daily by GitHub Actions.",
    metric: { value: "173", label: "daily pages archived" },
    stickers: [
      { label: "PRs merged", value: "7" },
      { label: "Runs", value: "Daily" },
      { label: "Lines merged", value: "+3.9K" },
    ],
    results: [],
    stack: ["Java", "Gradle", "Slack Web API", "GitHub Actions", "GitHub Pages"],
    links: [
      { label: "Repository", href: "https://github.com/apache/fineract-chat-archive" },
      { label: "Live archive", href: "https://mifos.github.io/chat-archive/daily/fineract/" },
    ],
    oss: {
      org: "Apache Fineract",
      repo: "https://github.com/apache/fineract-chat-archive",
      since: "FINERACT-2171",
      wanted: "Every public chat message in a simple static website that search engines can index (FINERACT-2171).",
      made: "A Java tool that pulls Slack history, formats it and renders dated HTML pages with a sitemap, plus the daily publishing workflow on Mifos.",
      deliverables: ["Slack client", "HTML renderer", "Sitemap + SEO", "Daily deploy"],
      result: { value: "173", label: "pages live" },
      stats: [
        { value: "7", label: "PRs merged" },
        { value: "+3.9K", label: "Lines" },
        { value: "Daily", label: "Publishing" },
      ],
      prs: [
        { title: "MVP for archiving #fineract Slack chat messages", number: "#8", href: fca(8), state: "merged" },
        { title: "Improve Slack message formatting", number: "#11", href: fca(11), state: "merged" },
        { title: "Prepare archive output for GitHub Pages", number: "#12", href: fca(12), state: "merged" },
        { title: "Render archive pages as HTML with dark mode", number: "#13", href: fca(13), state: "merged" },
        { title: "Preserve archive state between runs", number: "Mifos #1", href: mca(1), state: "merged" },
        { title: "Enable GitHub Pages publishing workflows", number: "Mifos #2", href: mca(2), state: "merged" },
      ],
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "Most answers about Fineract lived in the community's Slack, where search engines can't see them and history disappears for anyone outside the workspace. The ticket **FINERACT-2171** asked for every public message in a simple, indexable static website." },
        ],
      },
      {
        heading: "Finding the right shape",
        blocks: [
          { p: "My first attempt lived inside the Fineract codebase itself. Maintainers pointed out that it should be a crawler running outside the core, in its own repository, so I rebuilt it there." },
          {
            steps: [
              { title: "In core", detail: "Proposed as part of Fineract; maintainers asked for a separate tool." },
              { title: "Stacked PRs", detail: "Rebuilt as seven small pull requests: bootstrap, auth, channels, rendering, CI, rate limits, modules." },
              { title: "One MVP", detail: "Combined into a single MVP that was merged with its history preserved." },
              { title: "Moved to Mifos", detail: "Publishing moved to a Mifos repository to stay GDPR-compliant." },
            ],
          },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "cron", label: "Daily workflow", sub: "GitHub Actions", col: 0, row: 1, tone: "ext" },
                { id: "app", label: "Archive app", sub: "Java", col: 1, row: 1, tone: "accent" },
                { id: "slack", label: "Slack API", sub: "history, replies", col: 2, row: 0, tone: "ext" },
                { id: "cursor", label: "Cursor store", sub: "resume point", col: 2, row: 2, tone: "store" },
                { id: "render", label: "Renderers", sub: "HTML, sitemap", col: 3, row: 1 },
                { id: "pages", label: "GitHub Pages", sub: "public site", col: 4, row: 1, tone: "store" },
              ],
              edges: [
                ["cron", "app"],
                ["app", "slack"],
                ["app", "cursor"],
                ["app", "render"],
                ["render", "pages"],
              ],
              caption: "Each run resumes from the last cursor, so only new messages are fetched, then pages are rendered and published.",
            },
          },
        ],
      },
      {
        heading: "Polite to the Slack API",
        blocks: [
          { p: "Slack rate-limits history calls. Instead of failing the run or hammering the API, the client honours the `Retry-After` header and tries again once." },
          {
            code: {
              file: "chat/archive/SlackApiClient.java",
              lang: "java",
              note: "From the merged code.",
              code: `private HttpResponse<String> sendWithRetry(HttpRequest request)
        throws IOException, InterruptedException {
    HttpResponse<String> response = httpClient.send(request,
            HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() != 429) {
        return response;
    }
    Optional<Duration> retryAfter = parseRetryAfter(response);
    if (retryAfter.isEmpty()) {
        return response;
    }
    Thread.sleep(retryAfter.get().toMillis());
    return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
}`,
            },
          },
        ],
      },
      {
        heading: "What happened",
        blocks: [
          {
            metrics: [
              { value: "173", label: "daily pages for #fineract" },
              { value: "7", label: "PRs merged, Apache and Mifos" },
              { value: "Daily", label: "still publishing today" },
            ],
          },
          { p: "The maintainer merged the MVP with a traditional merge to keep every incremental commit. The archive has published every day since, and stayed useful as the community moved its chat to Matrix." },
        ],
      },
    ],
  },
  {
    slug: "apache-fineract-core",
    name: "Apache Fineract core",
    kind: "Open source",
    year: "2025–26",
    role: "Contributor",
    timeline: "Apache Fineract",
    headline: ["22 changes merged into a core banking system", "and shipped in release 1.15.0"],
    lede: "Apache Fineract is the open-source core banking platform behind lending and savings at microfinance institutions. My 22 merged pull requests cover login security, lending rules, test coverage and platform upgrades, and all of them shipped in release 1.15.0.",
    card: "22 merged PRs in Fineract core, from login security to loan moratoriums, all released in 1.15.0.",
    metric: { value: "22", label: "merged PRs" },
    stickers: [
      { label: "Released in", value: "1.15.0" },
      { label: "Lines merged", value: "+3.6K" },
      { label: "Website PRs", value: "8" },
    ],
    results: [],
    stack: ["Java", "Spring", "Gradle", "MariaDB", "PostgreSQL", "Hugo"],
    links: [{ label: "Apache Fineract", href: "https://github.com/apache/fineract" }],
    oss: {
      org: "Apache Fineract",
      repo: "https://github.com/apache/fineract",
      since: "Dec 2025",
      wanted: "Fixes and features from the issue tracker: safer logins, lending rules that match real practice, and better test coverage.",
      made: "Password reuse rules, login retry limits, forgot-password, loan moratoriums, transaction blocks on closed loans, unit tests and platform upgrades.",
      deliverables: ["Security", "Lending rules", "Tests", "Platform", "Website"],
      result: { value: "22", label: "PRs merged" },
      stats: [
        { value: "1.15.0", label: "Released" },
        { value: "+3.6K", label: "Lines" },
        { value: "8", label: "Site PRs" },
      ],
      prs: [
        { title: "Forgot password on login page", number: "#5369", href: fin(5369), state: "merged" },
        { title: "Limit login retries", number: "#5443", href: fin(5443), state: "merged" },
        { title: "Prohibit password re-use with a configurable setting", number: "#5367", href: fin(5367), state: "merged" },
        { title: "Principal and interest moratorium for progressive loans", number: "#5441", href: fin(5441), state: "merged" },
        { title: "Block transactions on closed or overpaid loans", number: "#5349", href: fin(5349), state: "merged" },
        { title: "Migrate fineract-site to a Hugo workflow", number: "site #53", href: site(53), state: "merged" },
      ],
    },
    sections: [
      {
        heading: "The project",
        blocks: [
          { p: "Fineract is the core banking engine many microfinance institutions run on: clients, loans, savings and accounting. Changes go through review by the project's committers, and land in the next release only once they pass its test suite." },
        ],
      },
      {
        heading: "What I changed",
        blocks: [
          {
            decisions: [
              {
                title: "Login security",
                why: "Configurable rules against password re-use, a limit on failed login attempts, and a forgot-password flow on the login page.",
                tradeoff: "Every rule is off by default and configurable, so existing institutions are not locked out by an upgrade.",
              },
              {
                title: "Lending rules",
                why: "Principal and interest moratoriums for progressive loans, a setting to block transactions on closed or overpaid loans, annual charges payable after their due date, and a fix for loans changing status during client transfers.",
                tradeoff: "Lending changes touch money, so each one came with tests for the edge cases.",
              },
              {
                title: "Quality and platform",
                why: "Unit tests for the SQL builder and external IDs, null-pointer fixes, an SBOM generator, MariaDB 12 support, consistent charsets, and a documentation skeleton.",
                tradeoff: "Small, unglamorous changes, but they make every later change safer.",
              },
            ],
          },
        ],
      },
      {
        heading: "The website",
        blocks: [
          { p: "The Fineract website was a set of large hand-maintained HTML files, hard to review and risky to edit. I migrated it to a Hugo source workflow with a containerized build, CI checks on every pull request and publishing automation, then followed up with accessibility, compliance and layout fixes." },
          { p: "Removing unneeded tools from the build image took it **from 1.28GB to 255MB**, as the maintainer noted when merging." },
        ],
      },
      {
        heading: "What happened",
        blocks: [
          {
            metrics: [
              { value: "22", label: "PRs merged into core" },
              { value: "1.15.0", label: "the release that shipped them" },
              { value: "8", label: "website PRs merged" },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "eclipse-sw360-and-shenyu",
    name: "Eclipse SW360 and Apache ShenYu",
    kind: "Open source",
    year: "2026",
    role: "Contributor",
    timeline: "Eclipse and Apache",
    headline: ["Faster license lookups,", "fewer leaks in an API gateway"],
    lede: "Eclipse SW360 tracks software components and their licences for compliance teams; Apache ShenYu is an API gateway. I made a slow licence operation parallel, fixed REST edge cases and cleaned up code in SW360, and fixed a resource leak and a shutdown bug in ShenYu.",
    card: "Parallel licence lookups and REST fixes in Eclipse SW360; a resource leak and shutdown fix in Apache ShenYu.",
    metric: { value: "12", label: "merged PRs" },
    stickers: [
      { label: "SW360", value: "9" },
      { label: "ShenYu", value: "3" },
      { label: "Orgs", value: "2" },
    ],
    results: [],
    stack: ["Java", "Spring", "REST", "Log4j2", "Disruptor"],
    links: [
      { label: "SW360", href: "https://github.com/eclipse-sw360/sw360" },
      { label: "ShenYu", href: "https://github.com/apache/shenyu" },
    ],
    oss: {
      org: "Eclipse SW360",
      repo: "https://github.com/eclipse-sw360/sw360",
      since: "Jan 2026",
      wanted: "Faster licence handling, correct REST responses and cleaner logging in a licence-compliance tool.",
      made: "Parallel execution for adding licences to linked releases, fixes for missing licences and attachment names, and Log4j2 cleanups.",
      deliverables: ["Performance", "REST fixes", "Logging"],
      result: { value: "12", label: "PRs merged" },
      stats: [
        { value: "9", label: "SW360" },
        { value: "3", label: "ShenYu" },
      ],
      prs: [
        { title: "Optimize addLicenseToLinkedReleases with parallel execution", number: "#3595", href: sw(3595), state: "merged" },
        { title: "Prevent null in HAL response for missing licenses", number: "#3597", href: sw(3597), state: "merged" },
        { title: "Prioritize attachment filename from request body", number: "#3584", href: sw(3584), state: "merged" },
        { title: "Fix OrderlyExecutor resource leak in shenyu-disruptor", number: "ShenYu #6269", href: shenyu(6269), state: "merged" },
        { title: "Set isClosing flag in closeGracefully as documented", number: "ShenYu #6263", href: shenyu(6263), state: "merged" },
      ],
    },
    sections: [
      {
        heading: "Eclipse SW360",
        blocks: [
          { p: "SW360 helps organisations track which open-source components they ship and under which licences. Adding a licence to every release linked to a project ran one release at a time; I changed it to run in parallel." },
          {
            list: [
              "**Parallel licence linking** for linked releases.",
              "**REST fixes:** no more null entries in responses when a licence is missing, and attachment names taken from the request body first.",
              "**Cleanups:** logging anti-patterns replaced with Log4j2, dead code removed, OpenAPI examples added.",
            ],
          },
        ],
      },
      {
        heading: "Apache ShenYu",
        blocks: [
          {
            list: [
              "**A resource leak** in the gateway's Disruptor-based executor, fixed so threads are released.",
              "**Graceful shutdown** now sets its closing flag as documented, so in-flight work is not cut off.",
              "**Tests** for version utilities.",
            ],
          },
        ],
      },
      {
        heading: "What happened",
        blocks: [
          {
            metrics: [
              { value: "9", label: "PRs merged in SW360" },
              { value: "3", label: "PRs merged in ShenYu" },
            ],
          },
        ],
      },
    ],
  },
];

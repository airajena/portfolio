import type { CaseStudy } from "@/lib/cases";

// Work shipped at BLG Technologies.

export const workCases: CaseStudy[] = [
  {
    slug: "arthamatrix",
    name: "ArthaMatrix",
    kind: "Work",
    year: "2025–26",
    role: "SDE-I, backend",
    timeline: "Launched June 2026",
    headline: ["Turning raw Tally books into", "audit-ready financial statements"],
    lede: "ArthaMatrix is an offline-first desktop platform for Indian chartered accountant firms. It pulls books out of Tally, maps thousands of ledgers to statutory heads, and generates Schedule III balance sheets, P&L statements and 30+ disclosure notes. I was the top contributor to the product, and rebuilt its reporting path from 21 seconds to 500 milliseconds.",
    card: "Offline-first financial statement automation for CA firms: Tally import, AI ledger mapping, Schedule III statements.",
    metric: { value: "97%", label: "faster reporting API" },
    stickers: [
      { label: "REST endpoints", value: "147" },
      { label: "Postgres tables", value: "46" },
      { label: "Report API", value: "500ms" },
    ],
    results: [
      { label: "Balance sheet API", before: 21000, after: 500, unit: "ms", better: "lower", display: ["21s", "500ms"] },
      { label: "Database round-trips per import batch", before: 5000, after: 1, unit: "", better: "lower", display: ["5,000", "1"] },
    ],
    stack: ["Go", "PostgreSQL", "Python", "pydantic-ai", "React", "Wails", "AWS Secrets Manager", "Razorpay"],
    links: [],
    work: {
      company: "BLG Technologies",
      client: "ArthaMatrix Technologies LLP",
      period: "2025 to 2026",
      badge: "Top contributor",
      summary:
        "A desktop product for CA firms that turns Tally books into Schedule III financial statements. I owned the Go backend's hardest paths: import, reporting performance, AI mapping and licensing.",
      shipped: [
        { name: "Reporting", detail: "Balance sheet and P&L from 21s to 500ms with wave-based goroutine fan-out, snapshots and per-risk caches." },
        { name: "Tally import", detail: "Set-based Postgres inserts with unnest: one round-trip per 5,000-voucher batch." },
        { name: "AI mapping", detail: "LLM ledger classification whose output is checked in code, so a made-up category can never reach a filed statement." },
      ],
      stats: [
        { value: "421", label: "of 1,058 commits" },
        { value: "147", label: "REST endpoints" },
      ],
      shots: [{ label: "Balance Sheet" }, { label: "Ledger mapping" }, { label: "Notes" }],
      caption: "ArthaMatrix desktop app, 2026",
      hue: 160,
    },
    sections: [
      {
        heading: "The product",
        blocks: [
          { p: "Chartered accountants spend a large part of every engagement preparing, reconciling and formatting financial statements, and the mapping from ledgers to statement heads is redone every period, for every client." },
          { p: "ArthaMatrix automates that. It reads a client's books straight from **Tally**, the accounting software most Indian businesses use, maps each ledger to its place in a Schedule III statement, and produces the balance sheet, P&L and **30+ disclosure notes**, with control checks before anything is frozen." },
          { callout: "**Constraint that shaped everything:** client data stays on the accountant's machine. Tally only answers on the machine it runs on, and the product had to work offline." },
          {
            metrics: [
              { value: "61K", label: "lines of Go across 133 files" },
              { value: "147", label: "REST endpoints" },
              { value: "46", label: "Postgres tables, 100% raw SQL" },
            ],
          },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          { p: "One binary runs on every machine. A local Go backend talks to the local Tally and to Postgres; a small Python cloud service handles licensing, payments and AI mapping." },
          {
            diagram: {
              nodes: [
                { id: "tally", label: "Tally Prime", sub: "XML over HTTP", col: 0, row: 0, tone: "ext" },
                { id: "ui", label: "Desktop UI", sub: "React + Wails", col: 0, row: 2, tone: "ext" },
                { id: "go", label: "Go backend", sub: "147 endpoints", col: 1, row: 1, tone: "accent" },
                { id: "pg", label: "PostgreSQL", sub: "local or LAN", col: 2, row: 0, tone: "store" },
                { id: "py", label: "Cloud service", sub: "Python, Flask", col: 2, row: 2 },
                { id: "llm", label: "LLM", sub: "via pydantic-ai", col: 3, row: 1, tone: "ext" },
                { id: "pay", label: "Payments", sub: "Razorpay", col: 3, row: 2, tone: "ext" },
              ],
              edges: [
                ["tally", "go"],
                ["ui", "go"],
                ["go", "pg"],
                ["go", "py"],
                ["py", "llm"],
                ["py", "pay"],
              ],
              caption: "Each machine imports from its own Tally. Only ledger names and groups ever leave the machine, for AI mapping.",
            },
          },
          {
            steps: [
              { title: "Standalone", detail: "Backend and Postgres on one machine, bound to localhost." },
              { title: "LAN server", detail: "The same binary also serves Postgres to the office network." },
              { title: "LAN client", detail: "Runs its own backend against its own Tally, and shares the server's database." },
            ],
          },
        ],
      },
      {
        heading: "21 seconds to 500 milliseconds",
        blocks: [
          { p: "The balance sheet ran about twelve queries one after another, and recomputed prior years that could never change. Three changes took it to **500ms**:" },
          {
            list: [
              "**Waves, not a queue.** Queries are grouped by what they depend on and each wave runs in parallel goroutines: four, then two, then one. Latency becomes the slowest query per wave, not the sum.",
              "**Snapshots for frozen years.** Closed years are materialized at freeze time, which removed about half of the balance sheet computation.",
              "**Caches with a TTL per risk.** 30 seconds for statement snapshots, 15 for control-check mappings (they gate the freeze), 5 minutes for permissions. The permission cache alone removed a 4-table join from all 147 endpoints.",
            ],
          },
          {
            code: {
              file: "reports/balance_sheet.go",
              lang: "go",
              note: "Simplified sketch of the approach, not the production file.",
              code: `func (s *Service) BalanceSheet(ctx context.Context, q Query) (*Sheet, error) {
	var bal Balances
	var groups Groups
	var py *Snapshot
	var opening Opening

	// Wave 1: independent reads, in parallel.
	w1, ctx1 := errgroup.WithContext(ctx)
	w1.Go(func() (err error) { bal, err = s.repo.ClosingAndOpening(ctx1, q); return })
	w1.Go(func() (err error) { groups, err = s.repo.Groups(ctx1, q.CompanyID); return })
	w1.Go(func() (err error) { py, err = s.snapshots.Frozen(ctx1, q.PriorYear); return })
	w1.Go(func() (err error) { opening, err = s.repo.Opening(ctx1, q); return })
	if err := w1.Wait(); err != nil {
		return nil, err
	}

	// Wave 2 needs wave 1; wave 3 needs everything.
	notes, err := s.notes(ctx, bal, groups)
	if err != nil {
		return nil, err
	}
	return assemble(bal, groups, py, opening, notes), nil
}`,
            },
          },
        ],
      },
      {
        heading: "Importing from Tally",
        blocks: [
          { p: "A client can have tens of thousands of ledgers, vouchers and voucher lines. Inserting them row by row meant one database round-trip per row. Postgres can take whole arrays in one statement, and `WITH ORDINALITY` keeps the returned IDs in the same order as the input, so foreign keys line up without a second lookup." },
          {
            code: {
              file: "db/repo/import.sql",
              lang: "sql",
              note: "Simplified from the production query; columns trimmed.",
              code: `INSERT INTO ledger_masters (company_id, import_session_id, ledger_name, primary_group, closing_balance)
SELECT $1, $2, d.ledger_name, d.primary_group, d.closing_balance
FROM unnest($3::text[], $4::text[], $5::float8[])
     WITH ORDINALITY AS d(ledger_name, primary_group, closing_balance, ord)
ORDER BY d.ord
RETURNING id, ledger_name;`,
            },
          },
          { p: "Stock items could not be bulk-fetched from Tally, so a client with 800 items used to mean 800 sequential calls. A pool of **5 workers** made that roughly five times faster, and every import is versioned inside one transaction so a failed import never leaves half a company behind." },
        ],
      },
      {
        heading: "AI mapping you can file",
        blocks: [
          { p: "Mapping thousands of ledgers by hand is the slowest part of the job, so an LLM suggests the statement head for each one. But the output ends up in a filed financial statement, so it is never trusted as-is." },
          {
            list: [
              "Ledgers go in **batches of 300**; only the ledger name and its Tally group are sent.",
              "Rate limits and gateway errors retry up to 3 times, honouring `Retry-After`.",
              "Below **0.70 confidence** the model abstains, and the ledger goes to manual review.",
              "Every prediction is checked against the database's own catalog of heads. Anything outside it is blanked.",
            ],
          },
          {
            code: {
              file: "mapping/sanitize.py",
              lang: "python",
              note: "Simplified sketch of the approach.",
              code: `def sanitize(predictions, catalog, min_confidence=0.70):
    """The prompt asks for exact heads; this makes it true."""
    allowed = {h.name: h for h in catalog}
    clean = []
    for p in predictions:
        head = allowed.get(p.head)
        if head is None or p.confidence < min_confidence:
            clean.append(Mapping(p.ledger, head=None, status="manual_review"))
        else:
            clean.append(Mapping(p.ledger, head=head.name, status="suggested"))
    return clean`,
            },
          },
        ],
      },
      {
        heading: "Correctness guarantees",
        blocks: [
          {
            decisions: [
              {
                title: "A local backend on every machine",
                why: "Tally only answers on its own machine, so a thin client would import from the wrong books. A server-to-client callback was tried and reverted: it turned every client's Tally into an inbound service.",
                tradeoff: "Every machine runs a backend, and upgrades must reach all of them.",
              },
              {
                title: "Raw SQL, no ORM",
                why: "The heavy paths are aggregations and set-based inserts that most ORMs cannot express, and query shape matters for speed.",
                tradeoff: "More SQL to review and test by hand.",
              },
              {
                title: "Frozen years cannot change, three times over",
                why: "A database trigger, an API that answers 409, and numbers materialized at freeze time. Nothing is back-filled, because that would rewrite history with today's logic.",
                tradeoff: "Reopening a year is a deliberate, audited path, not an edit.",
              },
              {
                title: "Abstain rather than guess",
                why: "A wrong mapping in a filed statement is worse than a blank one an accountant fills in.",
                tradeoff: "Fewer automatic mappings on messy books.",
              },
            ],
          },
          { p: "The licence check also works offline: signed tokens bound to the machine, with protection against winding the clock back. Uploaded trial-balance spreadsheets are verified by recomputing their contents, never by trusting what the file says about itself." },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            metrics: [
              { value: "97%", label: "faster balance sheet API" },
              { value: "1", label: "round-trip per 5,000 vouchers" },
              { value: "5×", label: "faster stock import" },
              { value: "421", label: "of 1,058 commits, top contributor" },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "barc-procurement-platform",
    name: "BARC procurement platform",
    kind: "Work",
    year: "2025",
    role: "SDE-I, backend",
    timeline: "Client project",
    headline: ["A procurement list that froze the browser", "now opens in 1.5 seconds"],
    lede: "The indent list in a procurement platform used by 500+ people a day loaded every one of its 10,000+ records into a single page. I found the three bottlenecks, moved paging to the server and cut the payload from about 2MB to 15KB.",
    card: "Server-side pagination and lookup caching for a procurement page with 10,000+ records and 500+ daily users.",
    metric: { value: "99%", label: "smaller payload" },
    stickers: [
      { label: "Before", value: "~8s" },
      { label: "Daily users", value: "500+" },
      { label: "After", value: "~1.5s" },
    ],
    results: [
      { label: "Time until the page is usable", before: 8000, after: 1500, unit: "ms", better: "lower", display: ["~8s", "~1.5s"] },
      { label: "Data sent to the browser", before: 2000, after: 15, unit: "KB", better: "lower", display: ["~2MB", "~15KB"] },
      { label: "Rows read per page view", before: 10000, after: 25, unit: "", better: "lower", display: ["10,000+", "25"] },
    ],
    stack: ["Java", "Servlets", "JSP", "JDBC", "SQL", "jQuery DataTables"],
    links: [],
    work: {
      company: "BLG Technologies",
      client: "BARC",
      period: "2025",
      badge: "Client: BARC",
      summary:
        "A procurement page that rendered 10,000+ rows on every visit. Measured it, found three bottlenecks, and rebuilt the list around server-side paging.",
      stats: [
        { value: "99%", label: "smaller payload" },
        { value: "500+", label: "daily users" },
      ],
      shots: [{ label: "Indent list" }, { label: "Filters" }],
      caption: "Procurement platform, 2025",
      hue: 25,
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "An **indent** is a procurement request. The indent list is the page people open first every day, with views for everyone, for divisional admins and for each employee's own requests." },
          { p: "It loaded **all 10,000+ indents** on every visit: a full table scan, a Java loop that rendered every row into HTML on the server, and pagination done in the browser afterwards. About **2MB of HTML** and roughly **8 seconds** before anyone could click anything, with the browser freezing while it rendered." },
          { callout: "**Goal:** make the page usable in about a second without changing how people use it: same filters, same sorting, same views." },
        ],
      },
      {
        heading: "Finding the bottlenecks",
        blocks: [
          { p: "I measured before changing anything, with browser DevTools, Postman and timing logs around each DAO query. Three problems stood out:" },
          {
            steps: [
              { title: "Full table scan", detail: "Every visit read every indent, though people only ever look at the first page." },
              { title: "N+1 lookups", detail: "Each row looked up its project name, procurement mode and status separately: potentially thousands of queries per visit." },
              { title: "Client-side paging", detail: "All rows were rendered into the DOM first, then hidden by JavaScript." },
            ],
          },
        ],
      },
      {
        heading: "The new path",
        blocks: [
          { p: "The table now asks the server for one page at a time. A new servlet loads the three lookup tables once, reads only the requested page from the database, and returns 25 rows as JSON." },
          {
            diagram: {
              nodes: [
                { id: "ui", label: "Indent table", sub: "DataTables, server mode", col: 0, row: 1, tone: "ext" },
                { id: "srv", label: "List servlet", sub: "AJAX, JSON", col: 1, row: 1, tone: "accent" },
                { id: "cache", label: "Lookup maps", sub: "3 bulk queries", col: 2, row: 0, tone: "store" },
                { id: "dao", label: "Paged DAO", sub: "LIMIT / OFFSET", col: 2, row: 2 },
                { id: "db", label: "Database", sub: "25 rows per page", col: 3, row: 1, tone: "store" },
              ],
              edges: [
                ["ui", "srv"],
                ["srv", "cache"],
                ["srv", "dao"],
                ["cache", "db"],
                ["dao", "db"],
              ],
              caption: "Each page view reads 25 rows plus a count, and resolves names from maps built once per request.",
            },
          },
          {
            code: {
              file: "indentList.js",
              lang: "js",
              note: "From the production change; the endpoint path is generalised.",
              code: `var table = $('#indent_List').DataTable({
    "processing": true,
    "serverSide": true,  // KEY: Enable server-side processing
    "ajax": {
        "url": "/indentListAjax",
        "type": "POST",
        "data": function(d) {
            d.procurementMode = $('#procurementMode').val() || '';
            d.projectId = $('#projectId').val() || '';
        }
    },
    "pageLength": 25,
    "lengthMenu": [[25, 50, 100], [25, 50, 100]],
    "order": [[1, "desc"]],
    "searchDelay": 500  // Debounce search for performance
});`,
            },
          },
          { p: "The N+1 fix: load each lookup table once, then resolve names from memory while building the 25 rows." },
          {
            code: {
              file: "IndentListAjaxServlet.java",
              lang: "java",
              note: "From the production change.",
              code: `// Pre-load lookup caches (KEY OPTIMIZATION)
HashMap<Long, String> projectNameCache = new HashMap<>();
HashMap<Long, String> procurementModeCache = new HashMap<>();
HashMap<String, IndentStatus> indentStatusCache = new HashMap<>();
// Load all projects once
for (Project p : projectDao.GetAllProjectDetails()) {
    projectNameCache.put(p.getId(), p.getProjectName());
}
// Fetch paginated data
Vector<Indent> indentdetails = dao.GetAllIndentWithPagination(
    start, length, orderColumn, orderDir, subQuery);`,
            },
          },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "Server-side paging, not lazy loading",
                why: "It cuts the database work and the network at the same time: 25 rows and 15KB of JSON instead of 2MB of HTML.",
                tradeoff: "Every page, sort or filter change is a round-trip, and each needs a count query for the totals.",
              },
              {
                title: "Bulk-load lookups instead of joining per row",
                why: "Three queries replace thousands, with no change to the schema of a live system.",
                tradeoff: "The maps are built per request; a shared cache would save more but needs invalidation.",
              },
              {
                title: "Sort in SQL through a column whitelist",
                why: "Sorting moved to the database, and column names come from a fixed mapping instead of user input.",
                tradeoff: "New sortable columns must be added to the mapping by hand.",
              },
              {
                title: "Keep the DataTables protocol",
                why: "The table already spoke draw, start, length and order. Implementing that on the server gave paging, sorting and search in the UI for free.",
                tradeoff: "The servlet is shaped by one front-end library's request format.",
              },
            ],
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            metrics: [
              { value: "~1.5s", label: "until usable, from ~8s" },
              { value: "99%", label: "less data sent" },
              { value: "25", label: "rows read, from 10,000+" },
              { value: "~850ms", label: "server response" },
            ],
          },
          { p: "The browser no longer freezes, and the server stopped struggling at peak hours because it no longer renders thousands of rows per visit." },
        ],
      },
      {
        heading: "What I'd do next",
        blocks: [
          {
            list: [
              "**A shared cache** for the lookup tables, invalidated when a project or status changes.",
              "**Indexes on the filtered columns**, so paged queries stay fast as the table grows.",
              "**Connection pooling and gzip** on the JSON responses.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "gail-samuhika-portal",
    name: "Samuhika portal for GAIL",
    kind: "Work",
    year: "2025–26",
    role: "SDE-I, full stack",
    timeline: "Client project",
    headline: ["One portal where 28 joint ventures", "report, get approved and get compared"],
    lede: "GAIL (India), a Maharatna public-sector company, has 28 joint ventures and subsidiaries. Their performance data used to be collected by hand, with no approval workflow and no validation. Samuhika gives every JV one place to submit, routes each submission through multi-tier approval, and lets GAIL compare them side by side. I'm the top author of the code that is still in it.",
    card: "Performance reporting, multi-tier approvals and analytics for GAIL's 28 joint ventures, on .NET 8 and Oracle.",
    metric: { value: "28", label: "JVs and subsidiaries" },
    stickers: [
      { label: "Roles", value: "10" },
      { label: "Lines I own", value: "51.8K" },
      { label: "Approval steps", value: "5" },
    ],
    results: [],
    stack: [".NET 8", "C#", "ASP.NET Core", "Dapper", "Oracle 19c", "QuestPDF", "Tesseract OCR", "Docker", "Jenkins"],
    links: [],
    work: {
      company: "BLG Technologies",
      client: "GAIL (India)",
      period: "Dec 2025 to Apr 2026",
      badge: "Client: GAIL",
      summary:
        "A reporting and approval portal for GAIL's joint ventures. Top author of the surviving code among six engineers, across auth, analytics, board agendas and automated reports.",
      shipped: [
        { name: "Auth and RBAC", detail: "10 roles, per-JV permissions checked twice, revocation that takes effect in 30 seconds." },
        { name: "Analysis", detail: "Compare any set of JVs in one query, across financial and sector-specific KPIs." },
        { name: "Board agendas", detail: "Uploads, OCR on scanned PDFs, meeting schedules and nominee-director scoping." },
      ],
      stats: [
        { value: "28", label: "JVs and subsidiaries" },
        { value: "51.8K", label: "lines I own" },
      ],
      shots: [{ label: "JV dashboard" }, { label: "Analysis" }, { label: "Approvals" }],
      caption: "Samuhika portal, 2026",
      hue: 30,
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "GAIL's corporate affairs team consolidates the financial and physical performance of **28 joint ventures and subsidiaries** for senior management. The data arrived by hand: no approval step at the JV's end, no validation, and no single place to compare one JV with another." },
          { callout: "**Goal:** every JV submits through the same portal, every number is approved before GAIL sees it, and GAIL can compare any set of JVs in seconds." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          { p: "A .NET 8 application in four layers (core, application, infrastructure, web), with Dapper and hand-written SQL on Oracle 19c. Background workers handle scheduled reports and OCR so requests stay fast." },
          {
            diagram: {
              nodes: [
                { id: "web", label: "Browser", sub: "Razor + Chart.js", col: 0, row: 1, tone: "ext" },
                { id: "app", label: "ASP.NET Core", sub: "MVC + API", col: 1, row: 1, tone: "accent" },
                { id: "ad", label: "Active Directory", sub: "LDAP", col: 2, row: 0, tone: "ext" },
                { id: "svc", label: "Services", sub: "analysis, workflow", col: 2, row: 1 },
                { id: "jobs", label: "Workers", sub: "reports, OCR", col: 2, row: 2 },
                { id: "repo", label: "Dapper repos", sub: "unit of work", col: 3, row: 1 },
                { id: "db", label: "Oracle 19c", sub: "", col: 4, row: 1, tone: "store" },
                { id: "mail", label: "Email", sub: "PDF reports", col: 3, row: 2, tone: "ext" },
              ],
              edges: [
                ["web", "app"],
                ["app", "ad"],
                ["app", "svc"],
                ["svc", "repo"],
                ["jobs", "repo"],
                ["repo", "db"],
                ["jobs", "mail"],
              ],
              caption: "Requests go through permission filters into services; scheduled reports and OCR run in background workers.",
            },
          },
        ],
      },
      {
        heading: "The approval workflow",
        blocks: [
          { p: "Each submission moves through a workflow defined in database tables, not hard-coded, so the client could change the flow without a release. Any step can send it back." },
          {
            steps: [
              { title: "Draft", detail: "JV data entry (J1) fills in financial and physical figures for the period." },
              { title: "JV review", detail: "The JV's approver (J2) checks and forwards." },
              { title: "GAIL review", detail: "A GAIL reviewer (G2) checks, and can delegate to a G1 reviewer." },
              { title: "Final approval", detail: "Senior management (G3) approves." },
              { title: "Finalized", detail: "The numbers become visible in dashboards and comparisons." },
            ],
          },
        ],
      },
      {
        heading: "Comparing JVs in one query",
        blocks: [
          { p: "Financial KPIs are the same for every JV, so they live in a wide, typed table. Physical KPIs differ by sector (city gas, power and so on), so they are stored as rows keyed by parameter. Comparing JVs reads all selected JVs in **one query**, then pivots in memory, instead of one query per JV." },
          {
            code: {
              file: "Services/Analysis/AnalysisService.cs",
              lang: "csharp",
              note: "From the production code.",
              code: `var sql = @"SELECT pd.JV_ID, jv.NAME as JV_NAME, pp.CODE as PARAM_CODE,
            pd.ACTUAL_VALUE, pd.CUMULATIVE_VALUE, pd.FY_TARGET
            FROM PHYSICAL_DATA pd
            JOIN JOINT_VENTURES jv ON pd.JV_ID = jv.ID
            JOIN PHYSICAL_PARAM_DEFINITIONS pp ON pd.PARAM_DEF_ID = pp.ID
            WHERE pd.JV_ID IN :JvIds
            AND pd.FISCAL_YEAR = :FiscalYear
            AND (:PeriodCode IS NULL OR pd.PERIOD_CODE = :PeriodCode)";
var data = await _unitOfWork.Connection.QueryAsync<dynamic>(sql, new
{ JvIds = request.JvIds, FiscalYear = fiscalYear, PeriodCode = request.Quarter });

// Group by JV and pivot parameters
var grouped = data.GroupBy(d => new { JvId = (string)d.JV_ID, JvName = (string)d.JV_NAME });
foreach (var group in grouped)
{
    var compItem = new JvComparisonItem { JvId = group.Key.JvId, JvName = group.Key.JvName };
    foreach (var param in group)
    {
        string paramCode = param.PARAM_CODE;
        decimal? value = param.CUMULATIVE_VALUE as decimal? ?? param.ACTUAL_VALUE as decimal?;
        compItem.Values[paramCode] = value;
    }
    result.TableData.Add(compItem);
}`,
            },
          },
          { p: "Lists are paged in the database with `OFFSET … FETCH NEXT`, and the home dashboard is cached in memory for two minutes so the most-visited page rarely touches Oracle." },
          {
            code: {
              file: "Controllers/HomeController.cs",
              lang: "csharp",
              note: "From the production code.",
              code: `if (!_cache.TryGetValue(DashboardCacheKey, out List<JointVentureDto>? data) || data == null)
{
    var fetched = await _jvService.GetDashboardDataAsync();
    data = fetched.ToList();

    var options = new MemoryCacheEntryOptions
    {
        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(2),
        SlidingExpiration = TimeSpan.FromMinutes(1)
    };
    _cache.Set(DashboardCacheKey, data, options);
}`,
            },
          },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "Check JV access twice",
                why: "A permission attribute checks the JV in the route before a controller runs, and repositories add their own JV and director-tenure filters. One missed check cannot leak another JV's data.",
                tradeoff: "Two places to update when the access rules change.",
              },
              {
                title: "Re-check permissions every 30 seconds",
                why: "Tokens carry permissions, but a revoked user should lose access quickly. Permissions are re-validated against the database with a 30-second cache.",
                tradeoff: "A small, steady database load instead of a check on every request.",
              },
              {
                title: "Validate reporting frequency on write, not on read",
                why: "A JV can switch from quarterly to monthly reporting mid-year. The rules decide what may be entered; stored data keeps plain period codes, so reads need no joins.",
                tradeoff: "Correctness depends on the write-time check, with no foreign key behind it.",
              },
              {
                title: "Typed columns for finance, rows for sector KPIs",
                why: "Financial ratios are shared and benefit from types; physical KPIs vary by sector and would otherwise need a column per sector.",
                tradeoff: "Sector KPIs have to be pivoted in the application.",
              },
            ],
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            metrics: [
              { value: "28", label: "JVs on one portal" },
              { value: "10", label: "roles, scoped per JV" },
              { value: "51.8K", label: "lines of code I own" },
            ],
          },
          { p: "Beyond the approval flow I built user and JV management, the analysis module, the board agenda and meeting module with OCR for scanned documents, nominee-director reports and automatic scheduled reports by email." },
        ],
      },
    ],
  },
  {
    slug: "tender-intelligence-system",
    name: "Tender Intelligence System",
    kind: "Work",
    year: "2025",
    role: "SDE-I, design and build",
    timeline: "Internal product",
    headline: ["A pipeline that reads every new tender", "and keeps only the ones worth bidding on"],
    lede: "Government tenders arrive by the thousand, most of them ineligible: hardware supply, turnover too high, missing certifications. I built the daily engine that logs in, fetches every new tender, checks eligibility against the company profile, unpacks the documents, writes a summary and checklist, and files everything in Drive before the team starts work.",
    card: "A daily pipeline: authenticated fetch, a 10+ rule eligibility engine, document processing and Drive filing.",
    metric: { value: "200×", label: "throughput" },
    stickers: [
      { label: "Eligibility rules", value: "10+" },
      { label: "Runs", value: "Daily" },
      { label: "Tenders a day", value: "10K+" },
    ],
    results: [{ label: "Tenders processed per day", before: 50, after: 10000, unit: "", better: "higher", display: ["50", "10K+"] }],
    stack: ["Python", "Playwright", "AWS S3", "Secrets Manager", "Google Drive API", "Docker", "scikit-learn", "Slack"],
    links: [],
    work: {
      company: "BLG Technologies",
      period: "2025",
      badge: "Internal product",
      summary:
        "The engine behind the bid team's day: every new tender fetched, judged against the company profile, and filed with a summary and checklist before anyone opens a laptop.",
      shipped: [
        { name: "Core engine", detail: "Authenticated fetch, eligibility rules, document processing, Drive filing and a self-healing backfill." },
        { name: "Dashboard", detail: "The team labels tenders, and a relevance model retrains on their choices." },
        { name: "Bid compiler", detail: "Technical bid assembly from 4–6 hours down to 15–20 minutes." },
      ],
      stats: [
        { value: "200×", label: "throughput" },
        { value: "10+", label: "eligibility rules" },
      ],
      shots: [{ label: "Daily run" }, { label: "Dashboard" }, { label: "Checklist" }],
      caption: "Tender Intelligence, 2025",
      hue: 210,
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "The bid team searched tender portals by hand, opened each tender, and judged eligibility one at a time: turnover, CMMI and ISO certifications, years in business, team size. Most tenders were never a fit, especially the ones that need **hardware supply**, which a software-only company cannot bid on." },
          { callout: "**Goal:** by the start of every working day, every new tender has been read, judged and filed, and the team only opens the ones they can win." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "cron", label: "Daily cron", sub: "06:00", col: 0, row: 1, tone: "ext" },
                { id: "auth", label: "Session login", sub: "headless browser", col: 1, row: 0 },
                { id: "s3", label: "S3 tracker", sub: "processed tenders", col: 1, row: 2, tone: "store" },
                { id: "pipe", label: "Pipeline", sub: "per tenant", col: 2, row: 1, tone: "accent" },
                { id: "elig", label: "Eligibility", sub: "10+ rules", col: 3, row: 0 },
                { id: "docs", label: "Documents", sub: "unzip, summarise", col: 3, row: 2 },
                { id: "drive", label: "Google Drive", sub: "filed by date, city", col: 4, row: 2, tone: "store" },
                { id: "slack", label: "Slack", sub: "run summary", col: 4, row: 0, tone: "ext" },
              ],
              edges: [
                ["cron", "auth"],
                ["auth", "pipe"],
                ["s3", "pipe"],
                ["pipe", "elig"],
                ["elig", "docs"],
                ["docs", "drive"],
                ["elig", "slack"],
              ],
              caption: "Only eligible tenders reach document processing. The S3 tracker makes every run safe to repeat.",
            },
          },
          {
            steps: [
              { title: "Authenticate", detail: "A headless browser signs in and picks up a fresh session token, with retries." },
              { title: "Fetch", detail: "Pull the day's tenders and drop anything already processed." },
              { title: "Judge", detail: "Run the eligibility rules; record a human-readable reason for every rejection." },
              { title: "Process", detail: "Download documents, unpack nested ZIPs up to five levels, write a summary and a checklist." },
              { title: "File", detail: "Upload to Drive under year, month, deadline, city and department; post stats to Slack." },
            ],
          },
        ],
      },
      {
        heading: "The eligibility engine",
        blocks: [
          { p: "Rules are explicit, not a model: each one compares the tender's criteria with a company profile and returns a reason a person can read, like \"Turnover: company ₹X Cr < required ₹Y Cr\". The hardware check runs first because it rejects the most tenders for the least work." },
          {
            code: {
              file: "services/eligibility_service.py",
              lang: "python",
              note: "From the production code.",
              code: `def _check_hardware_requirements(self, tender_data: Dict) -> Tuple[bool, Optional[str]]:
    """
    Detect if tender requires hardware procurement.
    BLG Technologies is SOFTWARE ONLY - no hardware supply.
    """
    fields_to_check = ['Eligibility_Criteria', 'Checklist', 'Tender_Title', 'Scope_of_Work']
    combined_text = ' '.join([tender_data.get(field, '') for field in fields_to_check]).lower()
    found_hardware = [kw for kw in self.hardware_keywords if kw in combined_text]
    if not found_hardware:
        return False, None
    software_count = sum(1 for kw in self.software_service_keywords if kw in combined_text)
    hardware_count = len(found_hardware)
    # If software dominates (4x), acceptable
    if software_count > hardware_count * 4:
        return False, None
    for hw_item in ['server', 'desktop', 'printer', 'router']:
        if re.search(rf'\\bsupply\\s+of\\s+.*{hw_item}', combined_text):
            return True, f"Hardware Procurement: {hw_item}"
    if hardware_count >= 5:
        return True, f"Hardware Required: {', '.join(found_hardware[:5])}"
    return False, None`,
            },
          },
        ],
      },
      {
        heading: "One codebase, many tenants",
        blocks: [
          { p: "Each tenant is a block of YAML deep-merged over the defaults: its own Drive folder, output paths and options. Credentials come from AWS Secrets Manager, never from the file." },
          {
            code: {
              file: "config.yaml",
              lang: "yaml",
              note: "Identifiers removed.",
              code: `default:
  document_processing:
    gdrive_folder_template:
      - "{year}"
      - "{month}"
      - "Pending"
      - "{submission_end_date}"
      - "{city}"
      - "{department}"
      - "RFP"
  prediction:
    relevance_threshold: 50
  backfill:
    days_to_check: 7
tenants:
  tenant_a:
    fetch_active_tenders: true
    document_processing:
      downloads_dir: "temp_downloads/tenant_a"`,
            },
          },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "Explicit rules before machine learning",
                why: "Every rejection needs a reason the bid team trusts and can check. Rules give that on day one; a model can learn from their decisions later.",
                tradeoff: "Keyword heuristics miss edge cases, so software-heavy tenders that mention servers are allowed through by a ratio check.",
              },
              {
                title: "State in S3, stateless workers",
                why: "The list of processed tenders survives redeploys and container restarts, so any run can be repeated without double-filing.",
                tradeoff: "One JSON file with no locking: fine for one daily run, not for parallel runs.",
              },
              {
                title: "A backfill that heals missed days",
                why: "If a run fails, the next one checks the previous seven days and processes whatever was missed.",
                tradeoff: "A long outage beyond seven days still needs a manual run.",
              },
              {
                title: "Session automation for authentication",
                why: "The portal's API only accepts a token issued after an interactive login, and tokens expire.",
                tradeoff: "A browser inside the container makes the image heavier.",
              },
            ],
          },
        ],
      },
      {
        heading: "Around the engine",
        blocks: [
          {
            list: [
              "**Dashboard.** The team marks tenders as relevant, and a TF-IDF and logistic-regression model retrains on those labels to rank the next day's tenders.",
              "**A second portal.** A sister pipeline scores tenders with an ensemble of three sentence-transformer models.",
              "**Bid compiler.** Turns a tender's checklist into a merged, indexed technical bid: **4–6 hours of manual work down to 15–20 minutes**.",
            ],
          },
          {
            metrics: [
              { value: "200×", label: "throughput, 50 to 10K+ a day" },
              { value: "10+", label: "eligibility rules" },
              { value: "15 min", label: "to compile a bid, from hours" },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "blg-aws-infrastructure",
    name: "BLG infrastructure",
    kind: "Work",
    year: "2025",
    role: "SDE-I, DevOps",
    timeline: "Company infrastructure",
    headline: ["Hand-built AWS servers", "brought under Terraform without downtime"],
    lede: "Every BLG product, from the tender pipeline to client portals, ran on AWS resources that had been created by hand. I moved 50+ of them across two regions into Terraform without disrupting a single service, automated the boring parts, and cut compute cost by 30%.",
    card: "50+ hand-built AWS resources moved into Terraform across two regions, with Jenkins CI/CD and cost automation.",
    metric: { value: "30%", label: "lower compute cost" },
    stickers: [
      { label: "AWS resources", value: "50+" },
      { label: "Regions", value: "2" },
      { label: "Under IaC", value: "100%" },
    ],
    results: [{ label: "Monthly compute cost", before: 100, after: 70, unit: "%", better: "lower", display: ["Before", "~$500/mo less"] }],
    stack: ["Terraform", "AWS", "EC2", "VPC", "Lambda", "EventBridge", "ECR", "IAM", "Jenkins", "OpenVPN"],
    links: [],
    work: {
      company: "BLG Technologies",
      period: "2025",
      badge: "Infrastructure",
      summary:
        "The ground everything else runs on: production in Mumbai, staging in Hyderabad, all of it as code, reviewed before it is applied.",
      shipped: [
        { name: "Terraform", detail: "Five reusable modules, a folder per environment and region, encrypted remote state." },
        { name: "Automation", detail: "Scheduled shutdown of staging, Docker cleanup and access-key rotation with Lambda." },
        { name: "CI/CD", detail: "Jenkins runs format, validate and plan on every PR; merging applies." },
      ],
      stats: [
        { value: "30%", label: "lower compute cost" },
        { value: "50+", label: "resources as code" },
      ],
      shots: [{ label: "Pipeline" }, { label: "Plan" }],
      caption: "Terraform + Jenkins, 2025",
      hue: 260,
    },
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "Servers, networks, buckets and container registries had been created by hand in the AWS console. Nobody could say exactly what existed, staging ran all night for nobody, and every change was a manual step someone had to remember." },
          { callout: "**Goal:** every resource described in code and reviewed before it changes, without taking down anything that customers rely on." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "pr", label: "Pull request", sub: "Git", col: 0, row: 1, tone: "ext" },
                { id: "ci", label: "Jenkins", sub: "fmt, validate, plan", col: 1, row: 1, tone: "accent" },
                { id: "mods", label: "Modules", sub: "EC2, VPC, S3, SG, IAM", col: 2, row: 0 },
                { id: "prod", label: "Production", sub: "ap-south-1", col: 3, row: 0, tone: "store" },
                { id: "stage", label: "Staging", sub: "ap-south-2", col: 3, row: 2, tone: "store" },
                { id: "eb", label: "EventBridge", sub: "schedules", col: 1, row: 2 },
                { id: "fn", label: "Lambda", sub: "stop, clean, rotate", col: 2, row: 2 },
                { id: "slack", label: "Slack", sub: "notifications", col: 4, row: 1, tone: "ext" },
              ],
              edges: [
                ["pr", "ci"],
                ["ci", "mods"],
                ["mods", "prod"],
                ["mods", "stage"],
                ["eb", "fn"],
                ["fn", "stage"],
                ["ci", "slack"],
              ],
              caption: "Changes flow through review into shared modules; schedules shut staging down when nobody is using it.",
            },
          },
        ],
      },
      {
        heading: "Moving live resources into code",
        blocks: [
          { p: "Rewriting infrastructure from scratch would have meant downtime. Instead, each existing resource was described in Terraform exactly as it already was, then imported into state." },
          {
            steps: [
              { title: "Inventory", detail: "List every resource in both regions, and document it." },
              { title: "Modules", detail: "Build reusable modules for EC2, VPC, S3, security groups and IAM." },
              { title: "Match", detail: "Write configuration that matches each live resource, ignoring attributes that drift on their own." },
              { title: "Import", detail: "Import in batches, most critical first, with scripts for Windows and Linux." },
              { title: "Gate", detail: "From then on, every change goes through a pull request and a reviewed plan." },
            ],
          },
          {
            code: {
              file: "stage/ap-south-2/ec2.tf",
              lang: "hcl",
              note: "Identifiers removed.",
              code: `module "ec2_apps_staging" {
  source = "../../modules/ec2"

  instance_type          = "t3.small"
  monitoring             = false
  vpc_security_group_ids = [module.sg_staging.security_group_id]
  subnet_id              = module.vpc_staging.public_subnets[0]

  tags = {
    Terraform   = "true"
    Environment = "staging"
    Team        = "devops"
  }
}`,
            },
          },
        ],
      },
      {
        heading: "Cost and toil",
        blocks: [
          { p: "Staging ran around the clock but was only used during the day. A scheduled Lambda stops every instance tagged as staging each evening, which is most of the **30%** saving." },
          {
            code: {
              file: "lambda/stop_staging.py",
              lang: "python",
              note: "From the production function.",
              code: `# Scheduled to run at 7 PM UTC daily
def lambda_handler(event, context):
    ec2 = boto3.client('ec2', region_name='ap-south-2')
    instances = ec2.describe_instances(
        Filters=[{'Name': 'tag:Environment', 'Values': ['staging']}]
    )
    instance_ids = [i['InstanceId'] for r in instances['Reservations']
                   for i in r['Instances']]
    ec2.stop_instances(InstanceIds=instance_ids)
    return {'statusCode': 200, 'stopped': len(instance_ids)}`,
            },
          },
          { p: "Other automations clean up old Docker images, rotate access keys and keep only the last ten images in each container registry." },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "A folder per environment and region",
                why: "Production and staging each have their own provider and state, sharing the same modules. A mistake in staging cannot touch production's state.",
                tradeoff: "Some glue files repeat between environments.",
              },
              {
                title: "Staging in a different region",
                why: "Separate region, separate network ranges and separate encrypted state keep the blast radius small.",
                tradeoff: "Cross-region differences have to be kept in mind when testing.",
              },
              {
                title: "Import, don't recreate",
                why: "Matching live resources and importing them meant no service was ever replaced.",
                tradeoff: "Slow, careful work, and some attributes have to be ignored rather than managed.",
              },
              {
                title: "SSH only through the VPN, roles instead of keys",
                why: "No instance accepts SSH from the internet, and applications use IAM roles instead of stored credentials.",
                tradeoff: "Engineers need the VPN up to reach a server.",
              },
            ],
          },
        ],
      },
      {
        heading: "Results",
        blocks: [
          {
            metrics: [
              { value: "30%", label: "lower compute cost, about $500 a month" },
              { value: "50+", label: "AWS resources under Terraform" },
              { value: "5 min", label: "to provision an instance, from hours" },
              { value: "2", label: "regions, zero downtime" },
            ],
          },
        ],
      },
    ],
  },
];

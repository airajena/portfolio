import type { CaseSection } from "@/lib/cases";
import type { GlyphName } from "@/lib/glyphs";

// Posts at /blog/<slug>. Same block format as the case studies in lib/cases:
// inline text supports **bold**, `code` and [links](https://...).
// Every number here comes from the matching case study. Add a post by adding an
// entry; the newest goes first.

export type Topic = "Performance" | "Databases" | "AI" | "Payments" | "Security" | "Concurrency";

export type Post = {
  slug: string;
  title: string;
  /** The one or two words set in serif italic at the end of the title. */
  accent: string;
  topic: Topic;
  /** Optional ISO date, shown when set. */
  date?: string;
  lede: string;
  glyph: GlyphName;
  /** Slug of the case study this note came out of. */
  from: string;
  sections: CaseSection[];
};

export const posts: Post[] = [
  {
    slug: "waves-not-a-queue",
    title: "A balance sheet should not take",
    accent: "21 seconds",
    topic: "Performance",
    lede: "Twelve queries, one after another, for a report people open all day. Getting it to 500 milliseconds took no new hardware, only a better question: what is each query waiting for?",
    glyph: "arrows",
    from: "arthamatrix",
    sections: [
      {
        heading: "Latency is a sum until you make it a maximum",
        blocks: [
          { p: "The balance sheet API in ArthaMatrix ran about twelve queries in sequence. None of them was scandalous alone. Together they took **21 seconds**, because a sequence costs the sum of its parts." },
          { p: "Most of those queries did not need each other. Closing balances do not wait for ledger groups. Last year’s snapshot does not wait for this year’s opening. They were in a line because that is how the code was typed." },
          { callout: "**The short version:** group queries by what they depend on, run each group in parallel, and latency becomes the slowest query per group instead of the sum of all of them." },
        ],
      },
      {
        heading: "Draw the dependencies first",
        blocks: [
          { p: "I wrote down each query and what it needed as input. That gave three waves: four queries that need nothing, two that need the first four, and one that needs everything." },
          {
            steps: [
              { title: "Wave one", detail: "Balances, groups, the frozen prior year and the opening. Independent, so all four run together." },
              { title: "Wave two", detail: "Work that needs the results of wave one." },
              { title: "Wave three", detail: "The final assembly, which needs all of it." },
            ],
          },
          {
            code: {
              file: "waves.go",
              lang: "go",
              note: "A simplified sketch of the pattern.",
              code: `g, ctx := errgroup.WithContext(ctx)
g.Go(func() (err error) { balances, err = repo.Balances(ctx, q); return })
g.Go(func() (err error) { groups, err = repo.Groups(ctx, q.CompanyID); return })
g.Go(func() (err error) { prior, err = snapshots.Frozen(ctx, q.PriorYear); return })
g.Go(func() (err error) { opening, err = repo.Opening(ctx, q); return })
if err := g.Wait(); err != nil {
	return nil, err // the first failure cancels the others
}`,
            },
          },
          { p: "`errgroup` earns its place here. If one query fails, the shared context is cancelled and the rest stop, so a broken request does not keep holding database connections." },
        ],
      },
      {
        heading: "The fastest query is the one you delete",
        blocks: [
          { p: "Parallelism was only part of it. The report also recomputed prior years on every request, and a closed financial year cannot change. Materialising those numbers when the year is frozen removed **about half** of the computation." },
          { p: "What was left got caches, each with a lifetime set by the cost of being wrong:" },
          {
            list: [
              "**15 seconds** for control-check mappings, because they decide whether a year can be frozen.",
              "**30 seconds** for statement snapshots.",
              "**5 minutes** for permissions. That one removed a four-table join from all 147 endpoints.",
            ],
          },
        ],
      },
      {
        heading: "What to take from it",
        blocks: [
          {
            list: [
              "**Measure the shape, not only the total.** A staircase in a trace means a sequence nobody asked for.",
              "**Parallel queries use more connections at once.** Size the pool for it, or you move the queue into the driver.",
              "**Pick a TTL by risk.** One global cache lifetime is a decision nobody made.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "security-that-fails-closed",
    title: "The empty username that saw",
    accent: "everything",
    topic: "Security",
    lede: "I audited my own dashboards for Apache Fineract and found that a missing username was treated as an admin. Here is the bug, the fix, and the test that keeps it fixed.",
    glyph: "bang",
    from: "fineract-business-intelligence",
    sections: [
      {
        heading: "One set of dashboards, many readers",
        blocks: [
          { p: "The Fineract BI stack serves the same Superset dashboards to everyone. Admins see every office, branch managers see only their own. The rule lives in the dataset: each query looks up the signed-in user in a mapping table." },
          { p: "During an audit of the project I asked the least interesting question I could think of. What happens if there is no username?" },
        ],
      },
      {
        heading: "Failing open",
        blocks: [
          { p: "Row-level security **failed open to admin** when the username was empty. No error, no warning, simply all the rows. The username also reached SQL without being escaped, so it could carry an injection." },
          { callout: "**A security check has three answers, not two:** yes, no, and I do not know. The third has to behave like no." },
          { p: "The fix makes identity a precondition. No username, no rows, before any role is considered:" },
          {
            code: {
              file: "delinquency_par_secure_latest.sql",
              lang: "sql",
              note: "From the merged code, trimmed.",
              code: `{% set username = (current_username() or '') | replace("'", "''") %}
select *
from analytics.mart_delinquency_par
where (
    '{{ username }}' != ''
    and (
        exists (select 1 from meta.user_office_mapping uom
                where uom.username = '{{ username }}' and uom.role_name = 'ADMIN')
        or office_id in (select office_id from meta.user_office_mapping
                         where username = '{{ username }}' and office_id is not null)
    )
)`,
            },
          },
        ],
      },
      {
        heading: "Test the absence",
        blocks: [
          { p: "Most tests check that the right person can see the right thing. Isolation needs the opposite: proof that a branch manager **cannot** see another office. Those tests were merged as [pull request #52](https://github.com/apache/fineract-business-intelligence/pull/52), and the audit fixes as [#63](https://github.com/apache/fineract-business-intelligence/pull/63)." },
          {
            list: [
              "**Try the empty case first:** no user, no role, no mapping row.",
              "**Assert on what is missing,** not only on what is present.",
              "**Write down the gap you did not close.** This design does not use database-native row policies yet, and the docs say so.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "never-trust-the-model",
    title: "Let the model suggest. Let the code",
    accent: "decide",
    topic: "AI",
    lede: "An LLM maps thousands of ledgers to statement heads in ArthaMatrix. None of its answers reach a filed statement on its word alone.",
    glyph: "braces",
    from: "arthamatrix",
    sections: [
      {
        heading: "A prompt is a request, not a guarantee",
        blocks: [
          { p: "Mapping ledgers by hand is the slowest part of preparing a financial statement, and a language model is good at it. But the prompt can ask for exact category names all day; nothing in the model forces it to comply. In a filed statement, an invented category is not a glitch. It is a wrong filing." },
          { p: "So the prompt asks, and the code checks." },
        ],
      },
      {
        heading: "The gate",
        blocks: [
          { p: "Every prediction passes two tests. Is the head in the database’s own catalogue? Is the confidence at least **0.70**? If either fails, the answer is blanked and the ledger goes to a person." },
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
          { callout: "**Abstain rather than guess.** A blank an accountant fills in is cheaper than a mistake an accountant has to find." },
        ],
      },
      {
        heading: "Send less",
        blocks: [
          { p: "Client data stays on the accountant’s machine. Only the ledger name and its Tally group leave it, in batches of 300. That is enough to classify a ledger, and it keeps balances out of the request entirely." },
          { p: "Rate limits and gateway errors retry up to three times and honour `Retry-After`. Boring, and the difference between a slow import and a failed one." },
        ],
      },
      {
        heading: "The trade",
        blocks: [
          { p: "On messy books the model abstains more, so there are fewer automatic mappings. That is the right direction for it to be wrong in." },
        ],
      },
    ],
  },
  {
    slug: "one-round-trip",
    title: "Five thousand vouchers, one",
    accent: "round trip",
    topic: "Databases",
    lede: "Row-by-row inserts pay the network toll for every row. Postgres will take the whole batch as arrays, and hand back the IDs in order.",
    glyph: "stack",
    from: "arthamatrix",
    sections: [
      {
        heading: "The toll",
        blocks: [
          { p: "A single client’s books can hold tens of thousands of ledgers, vouchers and voucher lines. Inserted one at a time, a batch of 5,000 vouchers means **5,000 round trips**. The database is mostly idle; the time goes into waiting for the next message." },
        ],
      },
      {
        heading: "Send columns, not rows",
        blocks: [
          { p: "`unnest` turns arrays into rows. Instead of 5,000 statements, you send one statement with one array per column." },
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
          { p: "`WITH ORDINALITY` numbers each element, so the insert follows the order of the input. The child rows need the new parent IDs, and this lines them up without a second lookup." },
          { callout: "**Return a natural key too.** The query hands back `ledger_name` next to `id`, so the mapping can be checked instead of assumed from position." },
        ],
      },
      {
        heading: "All or nothing",
        blocks: [
          { p: "Every import is versioned and runs inside one transaction. If anything fails, there is no half-imported company to clean up; the previous version is still the current one." },
          {
            list: [
              "**Parameter count stays constant.** A multi-row `VALUES` list grows with the batch; arrays do not.",
              "**One plan.** The statement text never changes, whatever the batch size.",
              "**It is only SQL.** No bulk-loader dependency and no temporary files.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "every-request-arrives-twice",
    title: "Assume every request arrives",
    accent: "twice",
    topic: "Payments",
    lede: "Phones lose signal, clients retry, and the second request looks exactly like the first. In a wallet, that has to mean one charge.",
    glyph: "semi",
    from: "velocityx",
    sections: [
      {
        heading: "The missing answer",
        blocks: [
          { p: "A client sends a payment and the connection drops. Did the money move? The client cannot know, so it does the sensible thing and sends it again. If the server treats that as a new payment, a flaky network has become a double charge." },
        ],
      },
      {
        heading: "Name the intent",
        blocks: [
          { p: "In VelocityX the client attaches an idempotency key to every transaction. The server stores the first response next to that key, with a SHA-256 hash of the request body. A retry with the same key and the same body gets the stored response back. Keys expire after 24 hours." },
          {
            code: {
              file: "transaction-service/.../IdempotencyServiceImpl.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `String requestHash = hashRequest(request);
if (!requestHash.equals(key.getRequestHash())) {
    log.warn("Idempotency key conflict: same key, different request");
    return null;
}

idempotencyHitCounter.increment();
return objectMapper.readValue(key.getResponseBody(), TransactionResponse.class);`,
            },
          },
          { p: "The hash matters. The same key with a **different** body is not a retry, it is a bug in the client, and it should never be answered with someone else’s receipt." },
        ],
      },
      {
        heading: "Write it down twice",
        blocks: [
          { p: "Under the keys sits a double-entry ledger. Every debit from a user’s wallet is a credit to a system wallet, and both rows record the balance before and after. A balance is a cached sum; the ledger is the truth, so any balance can be rebuilt and explained." },
        ],
      },
      {
        heading: "What I would tighten",
        blocks: [
          {
            list: [
              "**Reject a conflicting key outright** with a 4xx response, instead of returning nothing and leaving the decision to the caller.",
              "**Claim the key before doing the work,** with a unique constraint, so two identical requests in the same instant cannot both miss the lookup.",
              "**Test it end to end:** move money through every service and check that the ledger sums to zero.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "back-pressure-by-hand",
    title: "When the queue is full, make the boss",
    accent: "work",
    topic: "Concurrency",
    lede: "I wrote a thread pool without java.util.concurrent to find out what overload looks like from the inside. The best policy turned out to be a chore.",
    glyph: "prompt",
    from: "multi-threaded-web-server",
    sections: [
      {
        heading: "Three things can happen",
        blocks: [
          { p: "A server accepts work faster than it can finish it. The extra work can wait in a queue, be turned away, or slow down whoever is sending it. An unbounded queue picks the first option forever, which is how memory runs out while the dashboard still says everything is accepted." },
          { p: "So the queue in my web server is bounded, and the interesting part is what happens when it fills up." },
        ],
      },
      {
        heading: "Queue, grow, then push back",
        blocks: [
          {
            code: {
              file: "core/CustomThreadPool.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `// Try to add to queue
if (taskQueue.tryOffer(task)) {
    return;
}

// Queue is full - try to add a new worker thread
synchronized (workerLock) {
    if (workers.size() < maxPoolSize) {
        addWorker();
        if (taskQueue.tryOffer(task)) {
            return;
        }
    }
}

// Still can't queue - apply rejection policy
rejectedTasks.incrementAndGet();
rejectionPolicy.reject(task, this);`,
            },
          },
          { p: "The policy I use is **caller-runs**. The thread that accepts connections has to do the job itself. While it is busy, it is not accepting anything new, and intake slows to the speed of the work." },
          { callout: "**Back-pressure in one line:** the part of the system that creates the work should feel it when there is too much." },
        ],
      },
      {
        heading: "The catch",
        blocks: [
          { p: "While the accepting thread is working, new connections wait. For a server that would rather be slow than wrong, that is a fair trade. For one that must answer health checks on time, it is not, and rejecting early is kinder." },
          { p: "I have not benchmarked this yet. The next step is running wrk against the thread-pool and NIO modes under the same load, so the trade has numbers next to it." },
        ],
      },
    ],
  },
];

export const topics: Topic[] = ["Performance", "Databases", "AI", "Payments", "Security", "Concurrency"];

export const findPost = (slug: string) => posts.find((p) => p.slug === slug);

/** Reading time from the words in a post, at 220 a minute. */
export function minutes(post: Post) {
  const words = JSON.stringify(post.sections).split(/\s+/).length;
  return Math.max(2, Math.round(words / 220));
}

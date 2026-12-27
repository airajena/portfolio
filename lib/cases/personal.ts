import type { CaseStudy } from "@/lib/cases";

// Personal projects. Everything here is taken from the repos themselves; none of
// them has published benchmarks, so no performance numbers are claimed.

export const personalCases: CaseStudy[] = [
  {
    slug: "hexride",
    name: "HexRide",
    kind: "Personal",
    year: "2026",
    role: "Solo",
    timeline: "Personal project",
    headline: ["Matching riders to drivers", "on a map made of hexagons"],
    lede: "HexRide is a real-time ride-hailing backend: 8 Spring Boot services, Uber's H3 hexagonal index for finding nearby drivers, Redis locks so a ride is matched exactly once, Kafka for the ride lifecycle and WebSockets to push it to phones.",
    card: "8 Spring Boot services: H3 geospatial matching, Redis locks, Kafka events and live WebSocket updates.",
    metric: { value: "8", label: "microservices" },
    stickers: [
      { label: "Spatial index", value: "H3" },
      { label: "Event bus", value: "Kafka" },
      { label: "Commits", value: "71" },
    ],
    results: [],
    stack: ["Java 21", "Spring Boot", "Spring Cloud Gateway", "Kafka", "Redis", "PostgreSQL", "Uber H3", "WebSocket", "Resilience4j"],
    links: [{ label: "GitHub", href: "https://github.com/airajena/HexRide" }],
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "A ride-hailing backend has four hard problems hiding behind one button: two requests racing for the same driver, a flood of GPS updates every few seconds, prices that change by neighbourhood, and drivers who go offline without saying so." },
          { callout: "**Goal:** find the right nearby driver fast, match each ride exactly once, and keep both phones updated in real time." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "client", label: "Rider & driver apps", sub: "REST + WebSocket", col: 0, row: 1, tone: "ext" },
                { id: "gw", label: "API gateway", sub: "rate limit, breakers", col: 1, row: 1, tone: "accent" },
                { id: "ride", label: "Ride service", sub: "state machine", col: 2, row: 0 },
                { id: "loc", label: "Location service", sub: "GPS updates", col: 2, row: 2 },
                { id: "kafka", label: "Kafka", sub: "ride events", col: 3, row: 0, tone: "store" },
                { id: "redis", label: "Redis", sub: "H3 cells, locks", col: 3, row: 2, tone: "store" },
                { id: "match", label: "Matching service", sub: "ranks, claims", col: 4, row: 1 },
                { id: "ws", label: "WebSocket service", sub: "STOMP push", col: 4, row: 0 },
              ],
              edges: [
                ["client", "gw"],
                ["gw", "ride"],
                ["gw", "loc"],
                ["ride", "kafka"],
                ["loc", "redis"],
                ["kafka", "match"],
                ["redis", "match"],
                ["kafka", "ws"],
              ],
              caption: "A ride request becomes a Kafka event; matching reads nearby H3 cells from Redis, locks the ride, and the result is pushed to both phones.",
            },
          },
        ],
      },
      {
        heading: "Finding nearby drivers",
        blocks: [
          { p: "The map is split into H3 hexagons at resolution 9. Each driver is stored in a Redis set for the cell they are in, and moved when they cross into a new one. \"Nearby\" becomes the pickup cell plus rings of neighbours around it: a few set reads instead of a distance query over every driver." },
          {
            code: {
              file: "matching-service/.../MatchingServiceImpl.java",
              lang: "java",
              note: "From the repo.",
              code: `private List<DriverCandidate> findNearbyDrivers(Double lat, Double lng) {
    List<DriverCandidate> candidates = new ArrayList<>();

    // Get center H3 cell
    String centerH3 = H3Utils.coordsToH3(lat, lng);

    // Get all H3 cells in search area
    int kRings = Math.max(1, searchRadiusKm / 2);
    Set<String> searchArea = H3Utils.getKRing(centerH3, kRings);

    // Get drivers in those cells
    for (String h3Index : searchArea) {
        Set<String> drivers = redisTemplate.opsForSet().members("h3:" + h3Index);
        if (drivers != null) {
            for (String driverId : drivers) {
                DriverCandidate candidate = getDriverCandidate(driverId);
                if (candidate != null) {
                    candidates.add(candidate);
                }
            }
        }
    }

    return candidates;
}`,
            },
          },
          { p: "Candidates are ranked by distance (50%), rating (30%) and acceptance rate (20%). Driver locations expire after five minutes, so a phone that dies stops being offered rides on its own." },
        ],
      },
      {
        heading: "Matching exactly once",
        blocks: [
          { p: "Matching takes a Redis lock on the ride with an atomic set-if-absent and a 30-second expiry, then checks the driver is not already on a ride before assigning them. If the matching service crashes mid-way, the lock expires instead of blocking the ride forever." },
          {
            code: {
              file: "matching-service/.../DistributedLockService.java",
              lang: "java",
              note: "From the repo.",
              code: `public boolean acquireLock(String rideId, String driverId) {
    String lockKey = LOCK_PREFIX + rideId;

    // SETNX with expiry - atomic operation
    Boolean acquired = redisTemplate.opsForValue()
            .setIfAbsent(lockKey, driverId, Duration.ofSeconds(lockExpirySeconds));

    if (Boolean.TRUE.equals(acquired)) {
        log.debug("Lock acquired for ride: {} by driver: {}", rideId, driverId);
        return true;
    }

    log.debug("Failed to acquire lock for ride: {}", rideId);
    return false;
}`,
            },
          },
          {
            steps: [
              { title: "Requested", detail: "The rider asks; a fare estimate is cached for two minutes." },
              { title: "Accepted", detail: "Matching assigns a driver and publishes the event." },
              { title: "Arrived", detail: "The driver reaches the pickup point." },
              { title: "In transit", detail: "Starts only after the rider's 4-digit PIN is verified." },
              { title: "Completed", detail: "Every transition is audited and pushed over WebSocket." },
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
                title: "H3 cells instead of radius queries",
                why: "Hexagons are uniform, so neighbour rings are an honest approximation of distance, and the lookup cost doesn't grow with the number of drivers online.",
                tradeoff: "Cell edges are approximate; final ranking still uses real distance on the short list.",
              },
              {
                title: "Redis for live locations",
                why: "Location updates are frequent and short-lived. Sub-millisecond writes and built-in expiry fit them better than a relational table.",
                tradeoff: "Live positions are not durable; only trips are stored in Postgres.",
              },
              {
                title: "Kafka for the ride lifecycle",
                why: "Ride events fan out to matching, notifications and WebSockets independently, and can be replayed.",
                tradeoff: "More moving parts than a direct call, and eventual consistency between services.",
              },
            ],
          },
        ],
      },
      {
        heading: "What I'd do next",
        blocks: [
          {
            list: [
              "**Lock the driver as well as the ride**, so two different rides can never claim the same driver at the same instant.",
              "**Load tests** for the matching path, so it has numbers rather than claims.",
              "**Real ratings and acceptance rates** from the driver service instead of defaults.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "velocityx",
    name: "VelocityX",
    kind: "Personal",
    year: "2025",
    role: "Solo",
    timeline: "Personal project",
    headline: ["A wallet backend where every rupee", "is written down twice"],
    lede: "VelocityX is a digital wallet and payments backend in Java microservices: a double-entry ledger, idempotent transactions, holds and captures, a rewards ledger, rule-based fraud scoring and priority notifications, wired together with Kafka.",
    card: "Wallet and payments microservices: double-entry ledger, idempotency keys, holds, fraud rules and Kafka.",
    metric: { value: "2", label: "ledger rows per money move" },
    stickers: [
      { label: "Services", value: "8" },
      { label: "Ledger", value: "DR + CR" },
      { label: "Commits", value: "188" },
    ],
    results: [],
    stack: ["Java 17", "Spring Boot", "Spring Cloud Gateway", "Kafka", "PostgreSQL", "Redis", "Resilience4j", "Bucket4j", "Prometheus"],
    links: [{ label: "GitHub", href: "https://github.com/airajena/velocity-x" }],
    sections: [
      {
        heading: "The problem",
        blocks: [
          { p: "Moving money has no room for \"probably\". A retried request must not charge twice, a balance must always be explainable, and a suspicious transfer should be stopped before it settles." },
          { callout: "**Goal:** a wallet where every balance can be rebuilt from its ledger, every request is safe to retry, and risky transactions are scored before they go through." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "client", label: "Client", sub: "JWT", col: 0, row: 1, tone: "ext" },
                { id: "gw", label: "API gateway", sub: "auth, rate limit", col: 1, row: 1, tone: "accent" },
                { id: "tx", label: "Transactions", sub: "idempotency", col: 2, row: 0 },
                { id: "wallet", label: "Wallet", sub: "double-entry", col: 3, row: 0 },
                { id: "kafka", label: "Kafka", sub: "events, DLQs", col: 2, row: 2, tone: "store" },
                { id: "fraud", label: "Fraud rules", sub: "risk score", col: 3, row: 2 },
                { id: "notify", label: "Notifications", sub: "P0 / P1 / P2", col: 4, row: 2 },
                { id: "pg", label: "PostgreSQL", sub: "DB per service", col: 4, row: 0, tone: "store" },
              ],
              edges: [
                ["client", "gw"],
                ["gw", "tx"],
                ["tx", "wallet"],
                ["wallet", "pg"],
                ["tx", "kafka"],
                ["kafka", "fraud"],
                ["kafka", "notify"],
              ],
              caption: "Transactions call the wallet synchronously, behind a circuit breaker; everything else reacts to Kafka events.",
            },
          },
        ],
      },
      {
        heading: "Double-entry ledger",
        blocks: [
          { p: "Every debit from a user's wallet is a credit to a system wallet, and both are recorded with the balance before and after. Wallet rows are read with pessimistic write locks, so two transfers can't both spend the same balance." },
          {
            code: {
              file: "wallet-service/.../LedgerService.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `@Transactional
public void createDebitEntries(WalletTransaction transaction, Wallet wallet, Wallet systemWallet) {
    BigDecimal amount = transaction.getAmount();

    LedgerEntry walletDebit = LedgerEntry.builder()
            .transaction(transaction)
            .walletId(wallet.getWalletId())
            .entryType(LedgerEntryType.DEBIT)
            .entrySide("DR")
            .amount(amount)
            .balanceBefore(wallet.getBalance())
            .balanceAfter(wallet.getBalance().subtract(amount))
            .build();

    LedgerEntry systemCredit = LedgerEntry.builder()
            .transaction(transaction)
            .walletId(systemWallet.getWalletId())
            .entryType(LedgerEntryType.CREDIT)
            .entrySide("CR")
            .amount(amount)
            .balanceBefore(systemWallet.getBalance())
            .balanceAfter(systemWallet.getBalance().add(amount))
            .build();

    transaction.addLedgerEntry(walletDebit);
    transaction.addLedgerEntry(systemCredit);
    wallet.debit(amount);
}`,
            },
          },
          { p: "Payments that are not final yet use **hold, capture and release**: money moves from available to reserved, then either settles or goes back." },
        ],
      },
      {
        heading: "Safe to retry",
        blocks: [
          { p: "Clients send an idempotency key with every transaction. The first response is stored with a SHA-256 hash of the request; a retry with the same key and the same body gets the stored response instead of a second charge. Keys expire after 24 hours, and the Kafka producer is idempotent too." },
          {
            code: {
              file: "transaction-service/.../IdempotencyServiceImpl.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `public <T> TransactionResponse getCachedResponse(String idempotencyKey, T request) {
    Optional<IdempotencyKey> cached = idempotencyKeyRepository.findByIdempotencyKey(idempotencyKey);
    if (cached.isEmpty()) {
        return null;
    }

    IdempotencyKey key = cached.get();
    if (key.isExpired()) {
        idempotencyKeyRepository.delete(key);
        return null;
    }

    String requestHash = hashRequest(request);
    if (!requestHash.equals(key.getRequestHash())) {
        log.warn("Idempotency key conflict: same key, different request");
        return null;
    }

    idempotencyHitCounter.increment();
    return objectMapper.readValue(key.getResponseBody(), TransactionResponse.class);
}`,
            },
          },
        ],
      },
      {
        heading: "Fraud and notifications",
        blocks: [
          {
            list: [
              "**Fraud rules** run as a chain: velocity (10 transactions an hour, 50 a day), amount thresholds, location anomalies, device fingerprints and a blacklist. Their risk scores add up to approve, review or reject.",
              "**Notifications** are split into P0, P1 and P2 topics with their own per-customer rate limits, so a flood of marketing messages can never delay a security alert.",
              "**Failures** go to dead-letter topics, and calls from transactions to the wallet are wrapped in retries and a circuit breaker.",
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
                title: "Ledger first, balance second",
                why: "A balance is a cached sum. The ledger is the truth, so any balance can be audited and rebuilt.",
                tradeoff: "Two rows per movement and more storage than updating a number.",
              },
              {
                title: "Idempotency in the database",
                why: "Keys and stored responses survive restarts and are shared by every instance of the service.",
                tradeoff: "One extra read per transaction, and a cleanup job for expired keys.",
              },
              {
                title: "Synchronous wallet calls, asynchronous everything else",
                why: "A transfer must know whether the money moved before it answers. Fraud, rewards and notifications can follow.",
                tradeoff: "The wallet service is on the critical path, so it needs breakers and retries.",
              },
            ],
          },
        ],
      },
      {
        heading: "What I'd do next",
        blocks: [
          {
            list: [
              "**End-to-end tests** that move money through every service and check the ledger balances to zero.",
              "**Distributed rate limiting** in the gateway, backed by Redis instead of per-instance buckets.",
              "**A README and architecture docs**, so the design is readable without the code.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "multi-threaded-web-server",
    name: "Multi-threaded web server",
    kind: "Personal",
    year: "2026",
    role: "Solo",
    timeline: "Personal project",
    headline: ["A web server built without", "Java's concurrency library"],
    lede: "To understand what thread pools, locks and event loops really do, I built an HTTP server in Java 17 with all of them written by hand: a thread pool with back-pressure, a blocking queue, a read-write lock, a token-bucket rate limiter, an LRU cache, a circuit breaker, and an optional NIO event loop.",
    card: "An HTTP server with a hand-written thread pool, locks, rate limiter, circuit breaker and NIO event loop.",
    metric: { value: "7", label: "concurrency primitives, by hand" },
    stickers: [
      { label: "Java", value: "17" },
      { label: "Frameworks", value: "0" },
      { label: "Modes", value: "2" },
    ],
    results: [],
    stack: ["Java 17", "Maven", "NIO", "wait / notify", "Atomics"],
    links: [{ label: "GitHub", href: "https://github.com/airajena/multi-threaded-web-server" }],
    sections: [
      {
        heading: "Why build one",
        blocks: [
          { p: "Every backend framework sits on top of a thread pool and a socket loop, and most engineers never see either. I wanted to write them myself, without `ExecutorService` or `java.util.concurrent` locks, to understand where latency and failure actually come from." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "client", label: "Client", sub: "HTTP", col: 0, row: 1, tone: "ext" },
                { id: "accept", label: "Accept loop", sub: "ServerSocket", col: 1, row: 1, tone: "accent" },
                { id: "rl", label: "Rate limiter", sub: "token bucket", col: 2, row: 0 },
                { id: "pool", label: "Thread pool", sub: "custom, bounded", col: 2, row: 2 },
                { id: "proc", label: "Request processor", sub: "routes", col: 3, row: 1 },
                { id: "cache", label: "LRU cache", sub: "read-write lock", col: 4, row: 0, tone: "store" },
                { id: "cb", label: "Circuit breaker", sub: "CAS state", col: 4, row: 2 },
              ],
              edges: [
                ["client", "accept"],
                ["accept", "rl"],
                ["accept", "pool"],
                ["pool", "proc"],
                ["proc", "cache"],
                ["proc", "cb"],
              ],
              caption: "Each connection passes the rate limiter, then a worker from the custom pool handles it. An NIO event-loop mode replaces the accept loop.",
            },
          },
        ],
      },
      {
        heading: "The thread pool",
        blocks: [
          { p: "Tasks go into a bounded circular queue. When it is full, the pool grows up to its maximum size and tries again; only then does a rejection policy apply. The server uses **caller-runs**: the accepting thread does the work itself, which naturally slows down intake when the server is overloaded." },
          {
            code: {
              file: "core/CustomThreadPool.java",
              lang: "java",
              note: "From the repo.",
              code: `public void execute(Runnable task) {
    if (task == null) throw new NullPointerException("Task cannot be null");

    if (isShutdown) {
        rejectedTasks.incrementAndGet();
        throw new RejectedTaskException("Thread pool is shutdown");
    }

    submittedTasks.incrementAndGet();

    // Try to add to queue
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
    rejectionPolicy.reject(task, this);
}`,
            },
          },
        ],
      },
      {
        heading: "One thread, many connections",
        blocks: [
          { p: "In `--nio` mode, a single selector thread handles every connection with non-blocking channels. Each connection's state is attached to its selection key, and the key switches from read interest to write interest once a full request has arrived." },
          {
            code: {
              file: "io/NioEventLoop.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `private void handleRead(SelectionKey key) throws IOException {
    SocketChannel channel = (SocketChannel) key.channel();
    NioConnection connection = (NioConnection) key.attachment();

    ByteBuffer buffer = connection.getReadBuffer();
    int bytesRead = channel.read(buffer);

    if (bytesRead == -1) {
        closeConnection(key);
        return;
    }

    buffer.flip();
    String request = new String(buffer.array(), 0, buffer.limit());

    if (request.contains("\\r\\n\\r\\n")) {
        String response = createHttpResponse(request, connection);
        connection.setWriteData(response.getBytes());
        key.interestOps(SelectionKey.OP_WRITE);   // switch to write mode
    }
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
                title: "Back-pressure by caller-runs",
                why: "When the pool is saturated, making the accepting thread do the work slows intake instead of dropping requests or growing memory.",
                tradeoff: "Under heavy load, new connections wait while the acceptor is busy.",
              },
              {
                title: "A writer-preferring read-write lock",
                why: "The cache is read far more than written; many readers share it, and a waiting writer blocks new readers so it never starves.",
                tradeoff: "Readers pause briefly whenever a write is queued.",
              },
              {
                title: "A circuit breaker on compare-and-swap",
                why: "State changes between closed, open and half-open with atomic swaps instead of locks, with a cap on trial requests while half-open.",
                tradeoff: "Lock-free code is harder to read and reason about.",
              },
            ],
          },
        ],
      },
      {
        heading: "What I'd do next",
        blocks: [
          {
            list: [
              "**Benchmarks** with wrk, comparing the thread-pool and NIO modes under the same load.",
              "**Tests** for the pool and the lock, including the overloaded and shutdown paths.",
              "**Keep-alive** connections in NIO mode instead of closing after each response.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "job-application-microservices",
    name: "Job application microservices",
    kind: "Personal",
    year: "2025",
    role: "Solo",
    timeline: "Personal project",
    headline: ["Jobs, companies and reviews", "as three services that can fail alone"],
    lede: "A Spring Cloud system where jobs, companies and reviews are separate services: a gateway, service discovery, git-backed configuration, Feign clients behind circuit breakers, RabbitMQ for rating updates, tracing with Zipkin, and Kubernetes manifests.",
    card: "Spring Cloud services with a gateway, discovery, git-backed config, circuit breakers, RabbitMQ and Kubernetes.",
    metric: { value: "13", label: "containers, one compose file" },
    stickers: [
      { label: "Services", value: "3" },
      { label: "Messaging", value: "RabbitMQ" },
      { label: "Deploy", value: "K8s" },
    ],
    results: [],
    stack: ["Java 21", "Spring Boot", "Spring Cloud", "OpenFeign", "Resilience4j", "RabbitMQ", "PostgreSQL", "Zipkin", "Kubernetes"],
    links: [{ label: "GitHub", href: "https://github.com/airajena/job-application" }],
    sections: [
      {
        heading: "What it is",
        blocks: [
          { p: "A job board split into three services: jobs, companies and reviews. The point was to practise the whole Spring Cloud toolkit on something small enough to understand end to end." },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            diagram: {
              nodes: [
                { id: "client", label: "Client", sub: "HTTP", col: 0, row: 1, tone: "ext" },
                { id: "gw", label: "Gateway", sub: "routes", col: 1, row: 1, tone: "accent" },
                { id: "jobs", label: "Jobs", sub: "composes", col: 2, row: 0 },
                { id: "companies", label: "Companies", sub: "ratings", col: 2, row: 2 },
                { id: "reviews", label: "Reviews", sub: "publishes", col: 3, row: 0 },
                { id: "mq", label: "RabbitMQ", sub: "rating queue", col: 3, row: 2, tone: "store" },
                { id: "cfg", label: "Config server", sub: "git-backed", col: 4, row: 1, tone: "store" },
              ],
              edges: [
                ["client", "gw"],
                ["gw", "jobs"],
                ["gw", "companies"],
                ["jobs", "reviews"],
                ["reviews", "mq"],
                ["mq", "companies"],
              ],
              caption: "Jobs are enriched with company and review data over Feign; new reviews update company ratings through RabbitMQ.",
            },
          },
        ],
      },
      {
        heading: "Failing gracefully",
        blocks: [
          { p: "The jobs service builds each listing from the company and review services. If they are down, a circuit breaker returns a clear placeholder instead of an error page." },
          {
            code: {
              file: "jobms/.../JobServiceImpl.java",
              lang: "java",
              note: "From the repo, trimmed.",
              code: `@CircuitBreaker(name = "companyBreaker", fallbackMethod = "companyBreakerFallback")
public List<JobDTO> findAll() {
    return jobRepository.findAll().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
}

private JobDTO convertToDto(Job job) {
    Company company = companyClient.getCompany(job.getCompanyId());
    List<Review> reviews = reviewClient.getReviews(job.getCompanyId());
    return JobMapper.mapToJobWithCompanyDto(job, company, reviews);
}

public List<JobDTO> companyBreakerFallback(Exception e) {
    JobDTO fallbackJob = new JobDTO();
    fallbackJob.setId(-1L);
    fallbackJob.setTitle("Service Unavailable");
    fallbackJob.setDescription("The service is currently unavailable. Please try again later.");
    return List.of(fallbackJob);
}`,
            },
          },
          { p: "Posting a review publishes a message; the company service consumes it and recalculates the company's average rating, so writing a review never waits on the company service." },
        ],
      },
      {
        heading: "Key decisions",
        blocks: [
          {
            decisions: [
              {
                title: "Ratings updated by message",
                why: "Reviews and companies stay independent: a review is saved even if the company service is slow or down.",
                tradeoff: "A company's rating is briefly out of date after a new review.",
              },
              {
                title: "Configuration from git",
                why: "Every environment's settings live in one versioned repo, and services pick them up at start-up.",
                tradeoff: "The config server must be up before anything else starts.",
              },
            ],
          },
        ],
      },
    ],
  },
];

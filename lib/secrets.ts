/** What Ping tells people who reach the end and ask for a surprise. */
export const secrets: { title: string; text: string }[] = [
  { title: "Retries can finish off a sick service.", text: "Everyone tries again at the same moment, so the service that just stumbled gets its worst traffic yet. Back off, add some jitter, and cap the attempts." },
  { title: "Exactly-once is a promise the network can’t keep.", text: "A reply can get lost, so a careful sender repeats itself. Deliver at least once, make the handler idempotent, and the effect still happens once." },
  { title: "The average hides the pain.", text: "If a page makes 100 calls and each one is slow 1% of the time, 63% of page loads hit a slow one. Watch the p99, not the mean." },
  { title: "A queue doesn’t add capacity.", text: "It buys time. When work arrives faster than it leaves, a longer queue only makes the failure arrive later, with more people waiting in it." },
  { title: "Most slow pages aren’t slow code.", text: "They are one small query, sent again for every row. Ask for everything in a single trip and the loop disappears." },
  { title: "The last 10% of a server is expensive.", text: "With one server and random arrivals, going from 80% busy to 90% more than doubles the wait. Idle capacity is what fast feels like." },
  { title: "Slow is worse than down.", text: "A dead service fails at once. A slow one holds your threads while it thinks, until you are down too. That is what timeouts and circuit breakers are for." },
  { title: "Every index is a loan.", text: "Reads get faster today, and every write pays the interest from then on. Borrow for the queries you run, not the ones you imagine." },
  { title: "Money doesn’t belong in a float.", text: "In most languages 0.1 + 0.2 is 0.30000000000000004. A ledger uses integers or decimals, because it has to balance to the last paisa." },
  { title: "A cache is a second copy of the truth.", text: "The day you add one, you also decide how wrong it may be, and for how long. Choose that on purpose." },
  { title: "A backup nobody has restored is a hope.", text: "Practise the restore, time it, and write the number down. That number is your real recovery time." },
  { title: "Four nodes are no safer than three.", text: "A leader needs votes from a majority. Three nodes can lose one, and four can still only lose one. That’s why clusters come in odd sizes." },
];

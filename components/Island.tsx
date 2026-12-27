"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import Typed from "@/components/Typed";
import { answer, type Answer, type Passage } from "@/lib/ask";
import { play, usePrefs } from "@/lib/prefs";
import { secrets } from "@/lib/secrets";

// Ping: the black island at the top (bottom on phones). It says where you are,
// gives a short tour of the home page, answers questions from site text, and says
// goodbye when you reach the end of the home page.

type Mode = "idle" | "hint" | "intro" | "tour" | "chat" | "end";
type Bye = "ask" | "fine" | "broke" | "secret" | "bye";
type Msg = { from: "u" | "b"; text: string; links?: Answer["links"] };

const TOUR = [
  { at: "#work", name: "Selected work", say: "Four case files. The first one is a report that went from 21 seconds to half a second." },
  { at: "#path", name: "The path", say: "One company, three roles in a year, and open source on the side." },
  { at: "#beliefs", name: "How Aira works", say: "Four rules, each with something to break. Try killing the service in the last one." },
  { at: "#numbers", name: "The numbers", say: "Run the race. The slow side really does take 21 seconds." },
  { at: "#contact", name: "Say hello", say: "That’s the tour. If something here fits what you’re building, write to Aira." },
];

const SUGGESTED = ["What did Aira do at Apache Fineract?", "How was the balance sheet made fast?", "Kafka experience?", "Is Aira open to work?"];

let index: Promise<Passage[]> | null = null;
const loadIndex = () =>
  (index ??= fetch("/ask.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Passage[]>;
    })
    .catch((e) => {
      index = null; // let the next question try again
      throw e;
    }));

/** Open Ping with a question from anywhere on the page. */
export const askPing = (question?: string) => window.dispatchEvent(new CustomEvent("ping:ask", { detail: question }));
export const startTour = () => window.dispatchEvent(new Event("ping:tour"));

export default function Island() {
  const path = usePathname();
  const { motion } = usePrefs();
  const [mode, setMode] = useState<Mode>("idle");
  const [here, setHere] = useState({ name: "Ping", line: "Aira’s guide" });
  const [start, setStart] = useState(false); // at the top of the home page, on a phone
  const [step, setStep] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [mood, setMood] = useState("");
  const eyes = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGSVGElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const logEl = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [bye, setBye] = useState<Bye>("ask");
  const [facts, setFacts] = useState<string[]>([]);
  const [fact, setFact] = useState(0);
  const [secret, setSecret] = useState(0);
  const modeRef = useRef<Mode>("idle");
  modeRef.current = mode;

  // Where am I: sections announce themselves with data-sec / data-line.
  useEffect(() => {
    let timer = 0;
    let last = "";
    let ended = false;
    let from = scrollY;
    let travelled = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      ring.current?.style.setProperty("--left", String(1 - Math.min(1, Math.max(0, max > 0 ? scrollY / max : 0))));
      const line = innerHeight * 0.42;
      let found: HTMLElement | null = null;
      document.querySelectorAll<HTMLElement>("[data-sec]").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top < line && r.bottom > 0) found = s;
      });
      const el = found as HTMLElement | null;
      const m = modeRef.current;
      // Small screens keep the pill: the hero has the same buttons in reach.
      // The end of the home page: say goodbye once, and again only after a trip back up.
      const below = (document.querySelector(".ft-base")?.getBoundingClientRect().top ?? Infinity) - innerHeight;
      travelled += Math.abs(scrollY - from);
      from = scrollY;
      if (below > 600) ended = false;
      if (m === "end" && below > 400) return setMode("idle");
      if (path === "/" && below < -8 && !ended && (m === "idle" || m === "hint") && document.documentElement.dataset.ping !== "off" && !document.querySelector(".ft :focus-visible, :popover-open")) {
        ended = true;
        const s = Math.round(performance.now() / 1000);
        const spent = s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`;
        setFacts([
          "You reached the end. That was a full table scan.",
          `You spent ${spent} here. As a query, slow. As a visit, thank you.`,
          `You scrolled ${Math.max(1, Math.round(travelled * 0.0002646))} metres to get here. No index could have helped.`,
          "One report on this page went from 21 seconds to half a second. The rest is detail.",
          "Most of a backend is invisible. You notice it on the day it stops.",
        ]);
        setFact(0);
        setBye("ask");
        returnTo.current = null;
        return setMode("end");
      }
      if (m === "end") return;
      const top = path === "/" && scrollY < 90 && innerWidth > 1023;
      if (top && m !== "chat" && m !== "tour") {
        if (m !== "intro") setMode("intro");
      } else if (m === "intro") setMode("idle");
      // Ping covers the foot of the hero on phones, so it carries the scroll cue there.
      setStart(path === "/" && scrollY < 40 && innerWidth <= 860);
      const name = el?.dataset.sec ?? "Ping";
      if (name === last) return;
      last = name;
      setHere({ name, line: el?.dataset.line ?? "Aira’s guide" });
      if (top || m === "chat" || m === "tour") return;
      setMode("hint");
      clearTimeout(timer);
      timer = window.setTimeout(() => modeRef.current === "hint" && setMode("idle"), 2600);
    };
    if (["chat", "tour", "end"].includes(modeRef.current)) setMode("idle");
    let queued = 0;
    const on = () => {
      queued ||= requestAnimationFrame(() => {
        queued = 0;
        update();
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(queued);
      clearTimeout(timer);
    };
  }, [path]);

  // Eyes follow the pointer, and blink now and then.
  useEffect(() => {
    const el = eyes.current!;
    const look = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 120);
      el.style.setProperty("--ex", `${((dx / d) * 3.4 * reach).toFixed(2)}px`);
      el.style.setProperty("--ey", `${((dy / d) * 4.6 * reach).toFixed(2)}px`);
    };
    let t = 0;
    const blink = () => {
      el.classList.add("blink");
      setTimeout(() => el.classList.remove("blink"), 130);
      t = window.setTimeout(blink, 2600 + Math.random() * 3600);
    };
    t = window.setTimeout(blink, 2400);
    addEventListener("pointermove", look, { passive: true });
    return () => {
      removeEventListener("pointermove", look);
      clearTimeout(t);
    };
  }, []);

  const ask = useCallback(async (q: string) => {
    const question = q.trim();
    if (!question) return;
    setMsgs((m) => [...m, { from: "u", text: question }]);
    setMood("think");
    try {
      const a = answer(question, await loadIndex());
      setMsgs((m) => [...m, { from: "b", ...a }]);
      setMood("happy");
      play("tick");
    } catch {
      setMsgs((m) => [...m, { from: "b", text: "I couldn’t load the site text just now. Check your connection and ask again.", links: [] }]);
      setMood("");
    }
    setTimeout(() => setMood(""), 1400);
  }, []);

  const open = useCallback(
    (q?: string) => {
      returnTo.current = document.activeElement as HTMLElement | null;
      setMode("chat");
      loadIndex().catch(() => {});
      if (q) void ask(q);
    },
    [ask],
  );

  const close = useCallback(() => {
    setMode("idle");
    returnTo.current?.focus?.({ preventScroll: true });
  }, []);

  const goTo = useCallback((i: number) => {
    setMode("tour");
    setStep(i);
    document.querySelector(TOUR[i].at)?.scrollIntoView();
  }, []);

  useEffect(() => {
    const onAsk = (e: Event) => open((e as CustomEvent<string | undefined>).detail);
    const onTour = () => goTo(0);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modeRef.current === "chat") close();
        else open();
      } else if (e.key === "Escape" && ["chat", "tour", "end"].includes(modeRef.current)) close();
    };
    addEventListener("ping:ask", onAsk);
    addEventListener("ping:tour", onTour);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("ping:ask", onAsk);
      removeEventListener("ping:tour", onTour);
      removeEventListener("keydown", onKey);
    };
  }, [open, close, goTo]);

  useEffect(() => {
    if (mode === "chat") input.current?.focus({ preventScroll: true });
  }, [mode]);

  // Heard whenever the island grows into a panel or folds back into a pill.
  const size = mode === "idle" || mode === "hint" ? 0 : mode === "intro" ? 1 : 2;
  const wasSize = useRef(0);
  useEffect(() => {
    if (size === wasSize.current) return;
    play(size < wasSize.current ? "close" : mode === "end" ? "end" : "open");
    wasSize.current = size;
  }, [size, mode]);

  // The goodbye lines take turns, unless motion is off.
  useEffect(() => {
    if (mode !== "end" || bye !== "ask" || !motion) return;
    const t = setInterval(() => setFact((i) => (i + 1) % facts.length), 3800);
    return () => clearInterval(t);
  }, [mode, bye, motion, facts]);

  useEffect(() => {
    if (mode !== "end" || bye !== "bye") return;
    const t = setTimeout(() => setMode("idle"), 4000);
    return () => clearTimeout(t);
  }, [mode, bye]);

  const surprise = () => {
    // Steps of five visit all twelve before any repeats.
    setSecret((i) => (bye === "secret" ? i + 5 : Math.floor(Math.random() * secrets.length)) % secrets.length);
    setBye("secret");
    play("secret");
  };
  const say = (step: Bye) => {
    setBye(step);
    setMood(step === "fine" ? "happy" : "");
    play("tick");
  };

  useEffect(() => {
    logEl.current?.scrollTo({ top: logEl.current.scrollHeight });
  }, [msgs]);

  const title = mode === "end" ? "The end" : mode === "chat" ? "Ask Ping" : mode === "tour" ? TOUR[step].name : mode === "intro" ? "Ping" : here.name;
  const sub = mode === "end" ? "One last thing" : mode === "chat" ? "Quotes this site, never guesses" : mode === "tour" ? `Tour, ${step + 1} of ${TOUR.length}` : mode === "intro" ? "Aira’s guide" : start ? "Scroll ↓" : here.line;
  const panel = mode === "chat" || mode === "tour" || mode === "end";

  return (
    <>
      {(mode === "chat" || mode === "end") && <div className="nv-dim" onClick={close} aria-hidden="true" />}
      <div
        className={`nv ${mode}${start ? " start" : ""}`}
        ref={root}
        role={mode === "chat" ? "dialog" : "region"}
        aria-label="Ping, the site guide"
        onPointerEnter={(e) => e.pointerType === "mouse" && mode === "idle" && setMode("hint")}
        onPointerLeave={() => mode === "hint" && setMode("idle")}
      >
        <div className="nv-head">
          <button className="nv-bar" type="button" onClick={() => (mode === "chat" ? input.current?.focus() : open())} aria-label={`${title}. Ask Ping a question`}>
            <span className={`eyes ${mood}`} ref={eyes}>
              <span className="eye"><i /></span>
              <span className="eye"><i /></span>
            </span>
            <span className="nv-mid">
              <b>{title}</b>
              <span>{sub}</span>
            </span>
            {!panel && (
              <svg className="nv-ring" ref={ring} viewBox="0 0 28 28" aria-hidden="true">
                <circle cx="14" cy="14" r="10" />
                <circle cx="14" cy="14" r="10" pathLength={1} />
              </svg>
            )}
          </button>
          {panel && (
            <button className="nv-x" type="button" onClick={close} aria-label="Close">
              <Icon name="close" />
            </button>
          )}
        </div>

        {mode === "intro" && (
          <div className="nv-blk">
            <p className="nv-say">{motion ? "Kill the blue dot, or take the tour." : "Take the tour, or ask me anything."}</p>
            <div className="nv-ctl">
              <button className="nb wt" type="button" onClick={() => goTo(0)}>Take the tour</button>
              <button className="nb acc" type="button" onClick={() => open()}>Ask Ping</button>
              <Link className="nb" href="/contact">Contact</Link>
            </div>
          </div>
        )}

        {mode === "tour" && (
          <div className="nv-blk">
            <div className="nv-segs" aria-hidden="true">{TOUR.map((t, i) => <i key={t.at} className={i <= step ? "on" : ""} />)}</div>
            <p className="nv-say" aria-live="polite">{TOUR[step].say}</p>
            <div className="nv-ctl">
              {step < TOUR.length - 1 ? (
                <button className="nb wt" type="button" onClick={() => goTo(step + 1)}>Next</button>
              ) : (
                <Link className="nb wt" href="/contact">Write to Aira</Link>
              )}
              {step > 0 && <button className="nb" type="button" onClick={() => goTo(step - 1)}>Back</button>}
              <button className="nb" type="button" onClick={close}>Stop</button>
            </div>
          </div>
        )}

        {mode === "end" && (
          <div className="nv-blk" key={bye === "secret" ? `secret-${secret}` : bye}>
            <p className="nv-k">{{ ask: "End of file", fine: "All checks passed", broke: "Noted", secret: "An engineering secret", bye: "Connection closed" }[bye]}</p>
            {bye === "ask" && (
              <>
                <p className="nv-big">{facts.map((f, i) => <span key={f} className={i === fact ? "on" : ""}>{f}</span>)}</p>
                <div className="nv-segs" aria-hidden="true">{facts.map((f, i) => <i key={f} className={i === fact ? "on" : ""} />)}</div>
              </>
            )}
            <Typed
              className="nv-say"
              bold={bye === "secret" ? secrets[secret].title : ""}
              text={{
                ask: "One question before you go: did anything here break?",
                fine: "Then it’s safe to deploy. Want to tell Aira in person?",
                broke: "Good catch. Tell Aira what you saw, and it gets fixed.",
                secret: secrets[secret].text,
                bye: "Bye for now. I’ll keep the port open.",
              }[bye]}
            />
            <div className="nv-ctl">
              {bye === "ask" && <button className="nb wt" type="button" onClick={() => say("fine")}>No, all green</button>}
              {bye === "ask" && <button className="nb acc" type="button" onClick={() => say("broke")}>Something did</button>}
              {bye === "secret" && <button className="nb wt" type="button" onClick={surprise}>Another one</button>}
              {bye === "bye" && <button className="nb wt" type="button" onClick={() => say("ask")}>Wait, come back</button>}
              {bye !== "ask" && <Link className={`nb ${bye === "fine" || bye === "broke" ? "wt" : "acc"}`} href="/contact">Write to Aira</Link>}
              {bye === "broke" && <button className="nb acc" type="button" onClick={() => open()}>Ask me instead</button>}
              {bye !== "secret" && bye !== "bye" && <button className="nb" type="button" onClick={surprise}>Surprise me</button>}
              {bye === "secret" && <button className="nb" type="button" onClick={() => say("bye")}>That’s all, bye</button>}
            </div>
          </div>
        )}

        {mode === "chat" && (
          <div className="nv-blk">
            <div className="nv-log" ref={logEl} role="log" aria-live="polite">
              {msgs.length === 0 && <p className="msg b">Ask about a project, a tool or a decision. I search every case study and post on this site and show you where the answer is.</p>}
              {msgs.map((m, i) => (
                <div key={i} className={`msg ${m.from}`}>
                  {m.text}
                  {!!m.links?.length && (
                    <span className="msg-go">
                      {m.links.map((l) =>
                        l.href.endsWith(".pdf") ? (
                          <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>
                        ) : (
                          <Link key={l.href} href={l.href} onClick={() => setMode("idle")}>{l.label}</Link>
                        ),
                      )}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="nv-qs">
              {SUGGESTED.map((q) => (
                <button key={q} className="nv-q" type="button" onClick={() => ask(q)}>{q}</button>
              ))}
            </div>
            <form
              className="nv-ask"
              onSubmit={(e) => {
                e.preventDefault();
                const el = input.current!;
                void ask(el.value);
                el.value = "";
              }}
            >
              <input ref={input} aria-label="Your question" placeholder="Ask about the work" maxLength={200} autoComplete="off" enterKeyHint="send" />
              <button className="nb acc" type="submit" aria-label="Ask"><Icon name="up" /></button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}

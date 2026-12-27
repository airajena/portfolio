"use client";

import { useState } from "react";
import { CopyEmail } from "@/components/ContactBlock";
import { contact } from "@/lib/about";
import { play } from "@/lib/prefs";
import { site } from "@/lib/site";

const { personas } = contact;

/** Left: a normal form. Right: the same message as the HTTP request it would be. */
export default function Composer() {
  const [who, setWho] = useState(0);
  const [name, setName] = useState("");
  const [text, setText] = useState(personas[0].message);
  const [sent, setSent] = useState(false);
  const p = personas[who];
  const full = name.trim() ? `${text.trim()}\n\n${name.trim()}` : text.trim();
  const href = `mailto:${site.email}?subject=${encodeURIComponent(p.subject)}&body=${encodeURIComponent(full)}`;

  const pick = (i: number) => {
    // Keep what someone has already written; only swap an untouched template.
    if (text === personas[who].message || !text.trim()) setText(personas[i].message);
    setWho(i);
    setSent(false);
  };

  return (
    <>
      <div className="co" data-sec="Write" data-line="It’s just an HTTP request">
        <form
          className="co-f rv"
          onSubmit={(e) => {
            e.preventDefault();
            play("elect");
            setSent(true);
            location.href = href;
          }}
        >
          <fieldset>
            <legend>I’m a</legend>
            <div className="who">
              {personas.map((x, i) => (
                <button key={x.label} type="button" aria-pressed={i === who} onClick={() => pick(i)}><b>{x.label}</b><span>{x.line}</span></button>
              ))}
            </div>
          </fieldset>
          <label><span>Your name</span><input value={name} onChange={(e) => { setName(e.target.value); setSent(false); }} autoComplete="name" placeholder="Ada Lovelace" /></label>
          <label><span>Message</span><textarea required value={text} onChange={(e) => { setText(e.target.value); setSent(false); }} /></label>
          <div className="co-a">
            <button className="btn white" type="submit">Open in your mail app <span className="ar">→</span></button>
            <CopyEmail />
          </div>
        </form>

        <div className={`wire-p rv d1${sent ? " sent" : ""}`}>
          <h2>What that looks like to me <span className="tag now">Listening</span></h2>
          <pre aria-hidden="true">
            <span className="v">POST</span> /hello HTTP/1.1{"\n"}
            <span className="c">Host:</span> airajena.in{"\n"}
            <span className="c">Content-Type:</span> application/json{"\n\n"}
            {"{"}{"\n"}
            {"  "}&quot;from&quot;: <span className="s">{JSON.stringify(name || "you")}</span>,{"\n"}
            {"  "}&quot;as&quot;: <span className="s">{JSON.stringify(p.label.toLowerCase())}</span>,{"\n"}
            {"  "}&quot;subject&quot;: <span className="s">{JSON.stringify(p.subject)}</span>,{"\n"}
            {"  "}&quot;body&quot;: <span className="s">{JSON.stringify(text)}</span>{"\n"}
            {"}"}
          </pre>
          <div className="res-l">
            <div className="track"><i /></div>
            <p style={{ margin: "14px 0 0" }} aria-live="polite">
              {sent ? <><span className="ok">202 Accepted.</span> Your mail app has the rest. If it didn’t open, copy the address.</> : <span className="c">Waiting for you.</span>}
            </p>
          </div>
        </div>
      </div>

      <section className="sec" aria-labelledby="get-h">
        <h2 className="h2 rv" id="get-h" style={{ marginBottom: 32 }}>What you get <span className="srf">back.</span></h2>
        <ul className="get" key={who}>{p.get.map((g, i) => <li key={g}><i>{i + 1}</i>{g}</li>)}</ul>
      </section>
    </>
  );
}

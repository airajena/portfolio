"use client";

import { useState } from "react";
import Goo from "@/components/Goo";
import { askPing } from "@/components/Island";
import Icon from "@/components/Icon";
import { site } from "@/lib/site";

export function CopyEmail({ className = "btn line" }: { className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      location.href = `mailto:${site.email}`;
    }
  };
  return (
    <button className={className} type="button" onClick={copy}>
      <Icon name={done ? "check" : "copy"} />
      <span aria-live="polite">{done ? "Copied" : "Copy email"}</span>
    </button>
  );
}

export function Orbit() {
  return (
    <svg className="ct-orbit" viewBox="0 0 520 520" aria-hidden="true">
      <circle cx="260" cy="260" r="120" />
      <g><circle cx="260" cy="260" r="180" /><circle cx="260" cy="80" r="6" /></g>
      <g><circle cx="260" cy="260" r="240" /><circle cx="20" cy="260" r="4" /></g>
    </svg>
  );
}

export default function ContactBlock() {
  return (
    <section className="ct" id="contact" aria-labelledby="contact-h" data-sec="Contact" data-line="Last stop. Say hello.">
      <Orbit />
      <p className="lbl rv">Contact</p>
      <h2 className="h2 rv d1" id="contact-h">Say <span className="srf hl">hello.</span></h2>
      <p className="ct-p rv d2">Have a slow or fragile backend, or a team that needs one built? {site.status}.</p>
      <div className="ct-row rv d2">
        <Goo className="lg" href="/contact">Write a message</Goo>
        <CopyEmail />
        <button className="btn line" type="button" onClick={() => askPing()}>Ask Ping</button>
      </div>
      <div className="ct-meta rv d3">
        <div><span>Now</span><p>SDE-I, BLG Technologies</p></div>
        <div><span>Open source</span><p>GSoC 2026, Apache Fineract</p></div>
        <div><span>Email</span><p>{site.email}</p></div>
      </div>
    </section>
  );
}

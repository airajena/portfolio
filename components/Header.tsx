"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { setPref, usePrefs, type Prefs } from "@/lib/prefs";
import { site } from "@/lib/site";

const rows: { key: keyof Prefs; name: string; text: string }[] = [
  { key: "motion", name: "Motion", text: "Physics, reveals and loops. Switch it off if movement makes you dizzy." },
  { key: "sound", name: "Sound", text: "Small effects, synthesised in your browser. Nothing plays before your first click." },
  { key: "ping", name: "Ping", text: "The guide whose eyes follow you around. Send him off, or call him back." },
];

export default function Header() {
  const path = usePathname();
  const prefs = usePrefs();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const current = (href: string) => (path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined);

  return (
    <>
      <header className={`hd${scrolled ? " scrolled" : ""}`}>
        <div className="hd-in">
          <Link className="hd-mark" href="/">{site.name}</Link>
          <nav className="hd-nav" aria-label="Main">
            {site.nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={current(n.href)}>{n.label}</Link>
            ))}
            <i className="hd-sep" />
            <button className="cf-b" type="button" popoverTarget="comfort" aria-label="Comfort settings">
              <Icon name="sliders" />
              <span>Comfort</span>
            </button>
          </nav>
        </div>
      </header>

      <div className="cp" id="comfort" popover="auto" role="dialog" aria-labelledby="comfort-h">
        <h2 id="comfort-h">Comfort settings</h2>
        <p className="cp-lede">This site is playful on purpose. Tune it to how you like to browse; your choices are remembered.</p>
        {rows.map((r) => (
          <div className="cp-row" key={r.key}>
            <div>
              <b id={`cp-${r.key}`}>{r.name}</b>
              <p>{r.text}</p>
            </div>
            <button className="sw" type="button" role="switch" aria-checked={prefs[r.key]} aria-labelledby={`cp-${r.key}`} onClick={() => setPref(r.key, !prefs[r.key])} />
          </div>
        ))}
      </div>
    </>
  );
}

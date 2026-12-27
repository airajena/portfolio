import { Fragment } from "react";
import type { Metadata } from "next";
import { site } from "@/lib/site";
import Composer from "./Composer";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact",
  description: `${site.status}. Write to Aira Jena about a role, a project or open source.`,
};

const channels = [
  { label: "Email", sub: site.email, href: `mailto:${site.email}` },
  { label: "LinkedIn", sub: "/in/aira-jena", href: site.social[1].href },
  { label: "GitHub", sub: "@airajena", href: site.social[0].href },
  { label: "X", sub: "@Oxaira", href: site.social[2].href },
];

export default function Contact() {
  return (
    <main id="main">
      <header className="ph" data-sec="Contact" data-line="Aira replies personally">
        <p className="lbl rv">Contact</p>
        <h1 className="h1 rv d1">Say <span className="srf hl">hello.</span></h1>
        <p className="sec-sub rv d2">Hiring, building something, or working on open source? Pick who you are and you’ll get a message ready to edit and send. {site.status}.</p>
      </header>
      <Composer />
      <section className="sec" aria-labelledby="else-h" data-sec="Elsewhere" data-line="Four other doors">
        <h2 className="h2 rv" id="else-h" style={{ marginBottom: 32 }}>Or find me <span className="srf">here.</span></h2>
        <div className="chs">
          {channels.map((c, i) => (
            <a key={c.label} className={`rv d${Math.min(3, i + 1)}`} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}><b>{c.label}</b><span>{c.sub.split(/(?=@gmail)/).map((s, n) => <Fragment key={s}>{n > 0 && <wbr />}{s}</Fragment>)}</span></a>
          ))}
        </div>
      </section>
    </main>
  );
}

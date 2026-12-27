import Link from "next/link";
import AskButton from "@/components/AskButton";
import DotGlyph from "@/components/DotGlyph";

export default function NotFound() {
  return (
    <main id="main">
      <header className="ph" data-sec="404" data-line="Even I can’t find this one">
        <div style={{ width: 150, marginBottom: 36 }}><DotGlyph name="query" /></div>
        <h1 className="h1">Not <span className="srf hl keep">found.</span></h1>
        <p className="sec-sub">There’s no page at this address. It may have moved when the site was rebuilt.</p>
        <div className="ct-row">
          <Link className="btn" href="/work">See the work</Link>
          <AskButton className="btn line">Ask Ping</AskButton>
        </div>
      </header>
    </main>
  );
}

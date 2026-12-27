import type { ReactNode } from "react";
import ApprovalFlow from "@/components/demos/ApprovalFlow";
import BreakerDemo from "@/components/demos/BreakerDemo";
import RetryDemo from "@/components/demos/RetryDemo";
import RlsDemo from "@/components/demos/RlsDemo";
import ScanDemo from "@/components/demos/ScanDemo";
import WaveTrace from "@/components/demos/WaveTrace";
import "@/components/demos/demos.css";
import Viz, { visuals } from "@/components/viz/Viz";

// The exhibit at the top of a case study: a working model where there is one,
// the project's drawing at full size where there isn't.
const models: Record<string, { demo: ReactNode; note: string }> = {
  arthamatrix: { demo: <WaveTrace />, note: "The balance sheet request, before and after. Switch between the two." },
  "gail-samuhika-portal": { demo: <ApprovalFlow />, note: "A quarterly submission on its way through approval. Any step can send it back." },
  "barc-procurement-platform": { demo: <ScanDemo />, note: "One dot is one row. Run both queries and compare what the database has to read." },
  "fineract-business-intelligence": { demo: <RlsDemo />, note: "One dashboard, three readers. Change who is signed in." },
  velocityx: { demo: <RetryDemo />, note: "Send the payment twice, then switch the key off and try again." },
  "job-application-microservices": { demo: <BreakerDemo />, note: "Stop the companies service and watch the breaker open." },
};

export default function Exhibit({ slug }: { slug: string }) {
  const m = models[slug];
  const note = m?.note ?? visuals[slug]?.label;
  if (!note) return null;
  return (
    <figure className="ex rv">
      <div className="ex-b">{m ? m.demo : <Viz slug={slug} />}</div>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

import type { CSSProperties, ReactNode } from "react";
import "./viz.css";

// One small picture per project, showing the idea that made it work. Drawn on
// the server as plain markup: no images, no client code. Each plays once when
// it is scrolled into view (see Effects) and then rests on its last frame.
// Sizes are in em, so the same drawing works on a card and on a case page.

const n = (i: number, more?: CSSProperties) => ({ "--i": i, ...more }) as CSSProperties;
const times = <T,>(count: number, f: (i: number) => T) => Array.from({ length: count }, (_, i) => f(i));

/** Bars on two lanes: what ran before, and what runs now. */
function Lanes({ before, after, names }: { before: [number, number][]; after: [number, number][]; names: [string, string] }) {
  return (
    <div className="vz-lanes">
      {[before, after].map((bars, lane) => (
        <div key={names[lane]} className={lane ? "now" : ""}>
          <span>{names[lane]}</span>
          <div>{bars.map(([left, width], i) => <i key={i} style={n(lane ? 6 : i, { marginLeft: `${left}%`, width: `${width}%` })} />)}</div>
        </div>
      ))}
    </div>
  );
}

// 10,000 rows are 400 pages of 25. One cell is one page.
const Pages = () => (
  <div className="vz-pages">
    <svg viewBox="0 0 400 100" preserveAspectRatio="none">
      <defs>
        <pattern id="vz-page" width="10" height="10" patternUnits="userSpaceOnUse"><rect x="1" y="1.5" width="8" height="7" /></pattern>
      </defs>
      <rect className="all" width="400" height="100" fill="url(#vz-page)" />
      <rect className="one" x="1" y="1.5" width="8" height="7" />
    </svg>
    <p><span>400 pages of rows</span><b>Reads one</b></p>
  </div>
);

const tenders = [
  ["Desktop supply", "Hardware"],
  ["Metro signalling", "Turnover"],
  ["Citizen portal", "Keep"],
  ["Data centre", "CMMI level"],
];
const Judge = () => (
  <div className="vz-judge">
    {tenders.map(([title, reason], i) => (
      <p key={title} className={reason === "Keep" ? "keep" : ""} style={n(i)}><span>{title}</span><b>{reason}</b></p>
    ))}
  </div>
);

const Imported = () => (
  <div className="vz-tf">
    <div>{["EC2", "VPC", "S3", "IAM", "Security groups"].map((x, i) => <span key={x} style={n(i)}><i />{x}</span>)}</div>
    <p><span>$ terraform plan</span><b>No changes. Your infrastructure matches the configuration.</b></p>
  </div>
);

const loans = [72, 46, 88, 34, 58];
const Readers = () => (
  <div className="vz-rls">
    {[["Admin", -1], ["Branch manager", 2]].map(([who, only], c) => (
      <div key={who}>
        <span>{who}</span>
        {loans.map((w, i) => (only === -1 || only === i ? <i key={i} style={n(c * 3 + i, { width: `${w}%` })} /> : <i key={i} className="off" />))}
      </div>
    ))}
  </div>
);

// Message volume is illustrative; what matters is where the cursor stands.
const days = [5, 8, 4, 9, 6, 3, 2, 7, 9, 5, 6, 8, 3, 2, 6, 10, 7, 5, 8, 2, 3, 9, 6, 7, 5, 8, 3, 2, 7, 6, 9, 5];
const Cursor = () => (
  <div className="vz-cur">
    <div>
      {days.map((h, i) => <i key={i} style={{ height: `${h * 10}%` }} />)}
      <em />
      {[6, 8, 5, 7].map((h, i) => <i key={i} className="new" style={n(i, { height: `${h * 10}%` })} />)}
    </div>
    <p><span>Archived</span><b>New since the cursor</b></p>
  </div>
);

// 22 branches, each merged back into the line that became release 1.15.0.
const spans = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 1, 3, 2, 1];
const Merges = () => (
  <div className="vz-git">
    <svg viewBox="0 0 230 60" preserveAspectRatio="none">
      <path d="M0 50H230" />
      {spans.map((s, i) => {
        const to = 10 * (i + 1) - 2;
        const from = Math.max(0, to - s * 9 - 3);
        const top = 50 - s * 11;
        return (
          <g key={i} style={n(i)}>
            <path className="br" d={`M${from} 50C${from + 3} ${top} ${to - 3} ${top} ${to} 50`} />
            <path className="dot" d={`M${to} 50h0`} />
          </g>
        );
      })}
    </svg>
    <p><span>22 merged</span><b>Release 1.15.0</b></p>
  </div>
);

// H3 cells: the pickup, two rings of neighbours, and the drivers inside them.
const R = 15;
const W = R * Math.sqrt(3);
const at = (q: number, r: number) => [115 + W * (q + r / 2), 65 + R * 1.5 * r] as const;
const hex = (q: number, r: number, k = 1) => {
  const [x, y] = at(q, r);
  return `M${times(6, (i) => `${(x + R * k * Math.sin((i * Math.PI) / 3)).toFixed(1)} ${(y - R * k * Math.cos((i * Math.PI) / 3)).toFixed(1)}`).join("L")}Z`;
};
const far = (q: number, r: number) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const cells = times(5, (r) => times(5, (q) => [q - 2, r - 2] as const)).flat();
const ring = (k: number) => cells.filter(([q, r]) => far(q, r) === k).map(([q, r]) => hex(q, r, 0.93)).join("");
const drivers: [number, number, number, number][] = [[-2, 1, 3, -2], [1, 1, -3, 2], [2, -2, 2, 3], [-1, -1, 2, 2], [-4, 0, 2, 1], [4, -1, -2, 2], [-5, 2, 1, 0], [5, 0, 3, -3], [-3, -2, 2, 0], [3, 2, 0, 2], [7, -2, 0, 0], [-7, 1, 2, 2], [9, 1, 0, 1], [-9, 0, 1, 1], [11, -1, 1, 1], [-11, 2, 0, 2]];
const near = at(1, -1);
const pickup = at(0, 0);
const Hexes = () => (
  <svg className="vz-hex" viewBox="0 0 230 130">
    <defs>
      <pattern id="vz-net" x={115 - W / 2} y={65 - R} width={W} height={R * 3} patternUnits="userSpaceOnUse">
        <path className="net" d={`M0 ${R / 2}L${W / 2} 0L${W} ${R / 2}V${R * 1.5}L${W / 2} ${R * 2}L0 ${R * 1.5}ZM${W / 2} ${R * 2}V${R * 3}`} />
      </pattern>
    </defs>
    <rect x="-600" y="-110" width="1430" height="350" fill="url(#vz-net)" />
    <path className="r2" d={ring(2)} />
    <path className="r1" d={ring(1)} />
    <path className="me" d={hex(0, 0, 0.93)} />
    {drivers.map(([q, r, dx, dy]) => {
      const [x, y] = at(q, r);
      return <circle key={`${q},${r}`} className={far(q, r) > 2 ? "out" : ""} cx={(x + dx).toFixed(1)} cy={(y + dy).toFixed(1)} r="3" />;
    })}
    <path className="go" pathLength="1" d={`M${near[0].toFixed(1)} ${near[1].toFixed(1)}L${pickup[0].toFixed(1)} ${pickup[1].toFixed(1)}`} />
    <circle className="won" cx={near[0].toFixed(1)} cy={near[1].toFixed(1)} r="4.5" />
  </svg>
);

const Ledger = () => (
  <div className="vz-book">
    <p style={n(0)}><em>DR</em><span>Wallet</span><b>500.00</b></p>
    <p style={n(2)}><em>CR</em><span>System</span><b>500.00</b></p>
    <p className="sum" style={n(5)}><span>Difference</span><b>0.00</b></p>
    <p className="again" style={n(9)}><span>Same request again</span><b>No new rows</b></p>
  </div>
);

const Pool = () => (
  <div className="vz-pool">
    <div>
      <div><span>Accept</span><i className="acc" /></div>
      <div className="q"><span>Bounded queue</span><div>{times(8, (i) => <i key={i} style={n(7 - i)} />)}</div></div>
      <div><span>Workers</span><div className="w">{times(4, (i) => <i key={i} style={n(i)} />)}</div></div>
    </div>
    <p>Queue full? The accepting thread does the work.</p>
  </div>
);

const Uptime = () => (
  <div className="vz-up">
    {["Jobs", "Companies", "Reviews"].map((s, r) => (
      <div key={s}>
        <span>{s}</span>
        <div>{times(28, (i) => <i key={i} className={r === 1 && i > 12 && i < 21 ? "down" : ""} />)}</div>
      </div>
    ))}
  </div>
);

const roles = ["J1", "J2", "G2", "G3", "✓"];
const Steps = () => (
  <div className="vz-steps">
    <div>{roles.map((r, i) => <i key={r} style={n(i * 2)}>{r}</i>)}</div>
    <p><span>Draft</span><b>Finalized</b></p>
  </div>
);

const line: [number, number][] = [[0, 9], [9, 12], [21, 10], [31, 14], [45, 13], [58, 15], [73, 12], [85, 15]];

type Entry = { art: ReactNode; label: string };

export const visuals: Record<string, Entry> = {
  arthamatrix: {
    art: <Lanes before={line} after={[[0, 14], [0, 16], [0, 12], [0, 18], [19, 13], [19, 15], [35, 12]]} names={["In line", "In waves"]} />,
    label: "Queries that ran one after another now run in three parallel waves. Bar lengths are illustrative.",
  },
  "gail-samuhika-portal": { art: <Steps />, label: "A submission passes four roles before it is finalized." },
  "barc-procurement-platform": { art: <Pages />, label: "10,000 rows are 400 pages of 25. Opening the list used to read all of them; now it reads one." },
  "tender-intelligence-system": { art: <Judge />, label: "Each tender is checked against the company profile, and every rejection carries its reason. Sample tenders." },
  "blg-aws-infrastructure": { art: <Imported />, label: "Live resources were matched in code and imported, so Terraform had nothing to replace." },
  "fineract-business-intelligence": { art: <Readers />, label: "The same dashboard: an admin sees every office, a branch manager sees one. Sample data." },
  "fineract-chat-archive": { art: <Cursor />, label: "Each run starts at the saved cursor and fetches only what is new. Message volume is illustrative." },
  "apache-fineract-core": { art: <Merges />, label: "22 branches merged into Fineract core, all shipped in release 1.15.0." },
  "eclipse-sw360-and-shenyu": {
    art: <Lanes before={[[0, 20], [20, 17], [37, 23], [60, 18], [78, 22]]} after={[[0, 20], [0, 17], [0, 23], [0, 18], [0, 22]]} names={["One release at a time", "In parallel"]} />,
    label: "Adding a licence to linked releases ran one release at a time; now the releases run in parallel. Bar lengths are illustrative.",
  },
  hexride: { art: <Hexes />, label: "The pickup cell and its rings of neighbours are read from Redis. Only drivers inside them are ranked, and one is matched." },
  velocityx: { art: <Ledger />, label: "Every debit has an equal credit, and a retried request adds no new rows." },
  "multi-threaded-web-server": { art: <Pool />, label: "When the bounded queue and the workers are full, the accepting thread runs the task itself, which slows intake." },
  "job-application-microservices": { art: <Uptime />, label: "Companies goes down for a while. Jobs and Reviews keep running." },
};

export default function Viz({ slug }: { slug: string }) {
  const v = visuals[slug];
  if (!v) return null;
  return (
    <div className="vz" role="img" aria-label={v.label}>
      {v.art}
    </div>
  );
}

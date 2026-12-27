import type { Diagram as Data } from "@/lib/cases";

// Architecture from data: boxes on a grid, with packets travelling the edges.
const W = 158;
const H = 62;
const GX = 56;
const GY = 38;
const PAD = 14;

export default function Diagram({ data }: { data: Data }) {
  const cols = Math.max(...data.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...data.nodes.map((n) => n.row)) + 1;
  const vw = cols * W + (cols - 1) * GX + PAD * 2;
  const vh = rows * H + (rows - 1) * GY + PAD * 2;
  const pos = new Map(data.nodes.map((n) => [n.id, { x: PAD + n.col * (W + GX), y: PAD + n.row * (H + GY) }]));

  const edge = (from: string, to: string) => {
    const a = pos.get(from)!;
    const b = pos.get(to)!;
    if (a.x === b.x) {
      const down = b.y > a.y;
      return `M${a.x + W / 2} ${a.y + (down ? H : 0)}L${b.x + W / 2} ${b.y + (down ? -4 : H + 4)}`;
    }
    const right = b.x > a.x;
    const x1 = a.x + (right ? W : 0);
    const x2 = b.x + (right ? -4 : W + 4);
    const y1 = a.y + H / 2;
    const y2 = b.y + H / 2;
    const m = (x1 + x2) / 2;
    return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };
  const label = (id: string) => data.nodes.find((n) => n.id === id)!.label;

  return (
    <figure className="dia">
      <div className="dia-s" tabIndex={0} role="region" aria-label="Architecture diagram, scrollable">
        <svg viewBox={`0 0 ${vw} ${vh}`} style={{ minWidth: Math.min(vw, vw * 0.82) }} role="img" aria-label={data.edges.map(([a, b]) => `${label(a)} to ${label(b)}`).join(", ")}>
          {data.edges.map(([a, b], i) => {
            const d = edge(a, b);
            return (
              <g key={`${a}-${b}`}>
                <path className="e" d={d} />
                <circle className="p" r="4" style={{ offsetPath: `path("${d}")`, animationDelay: `${(i * 0.37) % 2.4}s` }} />
              </g>
            );
          })}
          {data.nodes.map((n) => {
            const p = pos.get(n.id)!;
            return (
              <g key={n.id} className={`n ${n.tone ?? ""}`} transform={`translate(${p.x} ${p.y})`}>
                <rect width={W} height={H} rx="16" />
                <text x={W / 2} y={n.sub ? 27 : 36}>{n.label}</text>
                {n.sub && <text className="s" x={W / 2} y="45">{n.sub}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>{data.caption}</figcaption>
    </figure>
  );
}

import { ImageResponse } from "next/og";
import { COLS, ROWS, glyph } from "@/lib/glyphs";
import { site } from "@/lib/site";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const { dots, lead } = glyph("braces");
  const c = 34;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 80px", background: "#f8f9fa", color: "#1f1f1f" }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, letterSpacing: -3, lineHeight: 1.08 }}>
          <span>{site.name}</span>
          <span style={{ color: "#444746" }}>builds fast backends</span>
          <span style={{ color: "#444746" }}>that stay correct.</span>
        </div>
        <svg width={c * COLS} height={c * ROWS} viewBox={`0 0 ${COLS} ${ROWS}`}>
          {dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.3} fill="#b4b8bd" />)}
          <circle cx={lead[0] + 0.5} cy={lead[1] + 0.5} r={0.6} fill="#0b57d0" />
        </svg>
      </div>
    ),
    size,
  );
}

import { glyph, type GlyphName } from "@/lib/glyphs";

/** A still dot-matrix character: the hero's display, used as a cover. */
export default function DotGlyph({ name }: { name: GlyphName }) {
  const { cols, rows, dots, lead } = glyph(name);
  return (
    <svg className="dg" viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true">
      {dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.3} />)}
      <circle className="ld" cx={lead[0] + 0.5} cy={lead[1] + 0.5} r={0.42} />
    </svg>
  );
}

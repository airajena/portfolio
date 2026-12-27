import { codeToHtml } from "shiki";
import CopyCode from "@/components/case/CopyCode";

type Props = { file: string; lang: string; code: string; note?: string };

/** Highlighted at build time, so no highlighter ships to the browser. */
export default async function Code({ file, lang, code, note }: Props) {
  const html = await codeToHtml(code, { lang, theme: "github-dark-default", colorReplacements: { "#0d1117": "#0b0b0c" } });
  return (
    <figure className="code">
      <figcaption><span>{file}</span><CopyCode code={code} /></figcaption>
      <div className="code-b" tabIndex={0} role="region" aria-label={`Code: ${file}`} dangerouslySetInnerHTML={{ __html: html }} />
      {note && <p className="code-n">{note}</p>}
    </figure>
  );
}

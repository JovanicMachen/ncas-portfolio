import katex from "katex";

/** Server-rendered KaTeX: ships static HTML + MathML, so equations print without JavaScript. */
export default function Tex({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, output: "htmlAndMathml" });
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

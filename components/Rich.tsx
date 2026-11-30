import { Fragment } from "react";

/** Numbered superscript citation. Shown only in the printed PDF (NCAS requirement); on the website sources live on /references. */
export function Cite({ n }: { n: number[] }) {
  return (
    <sup className="cite print-cite ml-[0.1em] font-mono text-[0.62em] font-medium tracking-normal text-cobalt">
      [
      {n.map((k, i) => (
        <Fragment key={k}>
          {i > 0 && ","}
          <a href={`/references#ref-${k}`} aria-label={`Reference ${k}`} className="hover:underline">
            {k}
          </a>
        </Fragment>
      ))}
      ]
    </sup>
  );
}

/** Render a string containing {{n}} citation markers. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\{\{([\d,\s]+)\}\}/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <Cite key={i} n={p.split(",").map((x) => parseInt(x.trim(), 10))} />
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

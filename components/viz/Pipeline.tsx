"use client";

import { useState } from "react";

/** Data-flow schematic of Environmental Health Intelligence, drawn from the project description. */
const stages = [
  { k: "01", t: "City input", d: "User enters a city name; the OpenAI API helps interpret ambiguous or misspelled names." },
  { k: "02", t: "Open-Meteo", d: "Weather and air-quality observations are requested over HTTP and returned as JSON." },
  { k: "03", t: "Measurements", d: "Temperature, humidity, PM2.5, PM10, and ozone are parsed from the JSON response." },
  { k: "04", t: "Risk score", d: "The measurements are combined into an estimated allergy risk score (not clinically validated)." },
  { k: "05", t: "Report", d: "An environmental health report with OpenAI-generated personalized recommendations." },
];

export default function Pipeline() {
  const [i, setI] = useState(0);
  return (
    <figure>
      <ol className="grid grid-cols-1 border-t border-ink sm:grid-cols-5" aria-label="Application data flow">
        {stages.map((s, j) => (
          <li key={s.k} className="relative border-b border-rule sm:border-b-0 sm:border-r last:border-r-0">
            <button
              type="button"
              onMouseEnter={() => setI(j)}
              onFocus={() => setI(j)}
              onClick={() => setI(j)}
              aria-pressed={i === j}
              className={`flex w-full flex-col items-start gap-1 px-3 py-3 text-left transition-colors ${i === j ? "text-cobalt shadow-[inset_0_2px_0_0_rgb(var(--c-cobalt))]" : "hover:text-cobalt"}`}
            >
              <span className={`font-mono text-[11.5px] text-cobalt`}>{s.k}</span>
              <span className="font-display text-[15px] leading-tight">{s.t}</span>
            </button>
            {j < stages.length - 1 && <span aria-hidden className="absolute -right-[5px] top-1/2 z-10 hidden h-[9px] w-[9px] -translate-y-1/2 rotate-45 border-r border-t border-ink bg-paper sm:block" />}
          </li>
        ))}
      </ol>
      <p className="no-print mt-3 min-h-[3rem] text-sm leading-relaxed text-ink" aria-live="polite">
        <span className="mr-2 font-mono text-[12.5px] text-cobalt">{stages[i].k}</span>
        {stages[i].d}
      </p>
      <ol className="print-only mt-2 hidden list-none space-y-0.5 text-[9pt]">
        {stages.map((s) => (
          <li key={s.k}><span className="mr-2 font-mono text-cobalt">{s.k}</span>{s.d}</li>
        ))}
      </ol>
      <figcaption className="mt-2 font-mono text-[12.5px] text-mute">Data flow · pytest unit tests cover application behavior</figcaption>
    </figure>
  );
}

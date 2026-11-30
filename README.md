# Jovanic Machen — NCAS Student Challenge Career Portfolio

Single-page portfolio built with **Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · HTML Canvas · KaTeX**.
All artwork is computed in the browser from mathematical models. No images, no backend, and no 3-D library: the Lorenz attractor is rotated and projected onto a 2-D canvas by hand.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build; fails if any NCAS limit is exceeded
```

## Deploy (Vercel)

Import the folder or repository into Vercel. The framework preset is detected automatically, and no environment variables are needed.

## Editing content

All text lives in `lib/content.ts`. The website and the printed PDF render from this one file.
Citations are written inline as `{{n}}` and link to reference `[n]`.
Set `profile.email` and `profile.linkedin` to show them in the hero and on the résumé. Empty values are hidden.

## Compliance guard

`lib/text.ts → assertCompliance()` runs at build time. It fails the build if:

- the executive summary is over 250 words,
- the skill count is not exactly 10,
- there are more than 3 featured projects,
- any project description or NASA-alignment paragraph is over 4 sentences.

The live counts are also printed on the page (in the §01 and §03 annotations and in the footer).

## Site structure

- `/` is a minimal home page with tiles that link out.
- Each topic has its own page: `/about`, `/skills`, `/projects` (and `/projects/[id]`), `/lab`, `/education`, `/career`, `/resume`, `/references`.
- `/portfolio` renders every section on one page and is the source of the PDF.
- All sections live in `components/sections.tsx`, so the pages and the PDF share identical content.
- A light/dark toggle sits in the top bar. Print always uses the light theme.

## Exporting the PDF

The PDF buttons download a ready-made file: `public/Jovanic Machen - NCAS Student Challenge - Career Portfolio.pdf`.
It is generated from `/portfolio`. Regenerate it after changing any content, with the dev server running:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\export-pdf.ps1
```

The script uses headless Edge or Chrome and also copies the file to `export/`. Printing `/portfolio` from a browser (Ctrl+P) gives the same result.

What happens when you print (`app/globals.css → @media print`, plus the `beforeprint` handlers in `lib/canvas.ts`):

- Every canvas draws a deterministic static frame. The navy Lorenz band switches to a light palette.
- Navigation and the interactive controls are hidden. The current parameter values are printed beside each figure.
- All "Technical details" panels print expanded, and scroll-reveal animations are forced visible.
- The résumé starts on a new page and is sized to fill exactly one Letter page.
- References start on a new page and print their full URLs.

## Visualizations

| Figure | Model |
| --- | --- |
| Hero wave field | Sum of sinusoids per curve, displaced by a Gaussian lens at the cursor |
| 4.1 Lorenz system | RK4 integration (Δt = 0.005, 14 000 steps); σ, ρ, β sliders; Hopf point and equilibria computed live; sensitivity twin trajectory |
| 4.2 Airfoil | Joukowski conformal map; inviscid potential flow with the Kutta condition; C_L from Kutta–Joukowski. Labeled as illustrative |
| 4.3 Pythagoras tree | Recursive construction; shows 2ⁿ growth and area conservation |
| 3.1 Pipeline | Data flow of Environmental Health Intelligence |
| 3.2 Stunting units | The study's reported figures (119,507 children, 14,629 flagged, MAE 1.59 cm, R² 0.72) |
| 3.3 MA backtest | Quant Trader's decision rule on a seeded synthetic GBM series. Labeled as not historical data |

The site respects `prefers-reduced-motion`. With it on, there is no auto-animation, and figures redraw only when you interact with them.
Canvases can be operated by keyboard: the Lorenz figure rotates with the arrow keys, and every slider is a native range input.

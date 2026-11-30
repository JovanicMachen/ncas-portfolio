# Handoff: Jovanic Machen · NCAS Student Challenge Career Portfolio

Read this first. It describes the current state, how to work on the project, the owner's preferences, and what is left to do.

## Status (Nov 29, 2026)

| | |
| --- | --- |
| Live site | https://ncas-portfolio.vercel.app (public, no login) |
| Full portfolio page (matches the PDF) | https://ncas-portfolio.vercel.app/portfolio |
| Repository | https://github.com/JovanicMachen/ncas-portfolio (public, branch `main`) |
| Hosting | Vercel project `ncas-portfolio` (team scope `divhacks-vercel`), linked to the GitHub repo. Every push to `main` redeploys automatically. |
| PDF | `public/Jovanic Machen - NCAS Student Challenge - Career Portfolio.pdf` (1.46 MB, 17 pages, résumé alone on one page) |
| **Deadline** | **NCAS Career Portfolio due November 30, 2026** |

## Next steps (in priority order)

1. **Citations must be visible on the website.** NCAS requires in-text citations, and the PDF must match the website exactly. Right now citations are hidden on screen and shown only in print: `components/Rich.tsx` adds the class `print-cite`, and `app/globals.css` sets `.print-cite { display: none }` outside print. Fix: make them visible on screen, at least on `/portfolio`. Keep them small and subtle, since the owner disliked how noisy they looked.
2. **Show at most 3 experiences.** NCAS allows "≤ 3 experiences". `/portfolio` and the PDF currently also show:
   - "More projects": Quant Trader (full write-up with NASA alignment) and Campus-Connect.
   - An "Education & experience" timeline: Columbia Start Me Up, Stanford CCOP, Code in Place, Ascendia Systems AI, CodePath.

   Recommended fix: keep only the three featured projects as write-ups. Turn the rest into a short "Programs" list (names only, no descriptions) on `/portfolio` and in the PDF. Topic pages can keep more detail, but the website and PDF must still match, so prefer changing the shared section components.
3. **Résumé email.** The header has no email (`profile.email` is empty in `lib/content.ts`). Ask the owner which email to use.
4. **Reference [4]** (Inductive Monitoring System) links to the generic https://technology.nasa.gov/. A specific page was not found (`technology.nasa.gov/patent/ARC-15058` returns 404). Replace it if the owner provides one.
5. After any content change:
   - Regenerate the PDF (see "PDF export" below).
   - Re-check that the résumé is still one page and the PDF is under 6 MB.
   - Commit and push.
6. **Submitting:**
   - Website link: https://ncas-portfolio.vercel.app/portfolio
   - PDF: `Jovanic Machen - NCAS Student Challenge - Career Portfolio.pdf`

## NCAS requirements (from the official brief)

- Executive Summary ≤ 250 words.
- Technical Skills: 3 to 10 skills.
- Experiences and Projects: ≤ 3 experiences, each with a description of ≤ 4 sentences plus a NASA alignment of ≤ 4 sentences.
- Résumé: 1 page maximum.
- NASA career pathway alignment throughout.
- In-text citations (superscripts are fine) and a reference list at the bottom of the portfolio.
- The website is the primary submission. The PDF must be exported from the website and contain the exact same content.
- File names must include the full name and "NCAS Student Challenge". English only. PDF limit 6 MB.
- No NASA logos ("meatball" or "worm"). The NCAS logo is allowed. Do not imply NASA employment.

**Build-time guard:** `lib/text.ts` → `assertCompliance()` runs from `components/sections.tsx`. The build fails if:
- the summary is over 250 words,
- the skill count is not exactly 10,
- there are more than 3 featured projects,
- any featured description or NASA alignment is over 4 sentences.

It checks only `projects` (the featured list), not `moreProjects`.

## Run it (Windows, PowerShell)

Node.js LTS, Git, and the GitHub CLI are installed. In a fresh shell they are on PATH. In an old shell, prepend `C:\Program Files\nodejs`, `C:\Program Files\Git\cmd` and `C:\Program Files\GitHub CLI`.

```powershell
npm install
```

```powershell
npm run dev        # http://localhost:3000
```

```powershell
npm run build      # production build + compliance check
```

```powershell
npx tsc --noEmit   # type check
```

- Restart the dev server after editing `tailwind.config.ts`, because it does not hot-reload.
- With `dynamicParams = false`, new project ids also need a restart.

### PDF export

With the dev server running:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\export-pdf.ps1
```

- It prints `/portfolio` with headless Edge or Chrome to `public/<required filename>.pdf` and copies it to `export/` (which is git-ignored).
- The site's PDF buttons download this file directly. There is no print dialog: this was a deliberate owner request.

### Deploy

`git push` to `main`; Vercel builds automatically. Manual alternative: `npx vercel deploy --prod --yes`. You are already logged in and the project is linked.

Commits use the owner's GitHub no-reply email, which is already set in the repo's git config. Don't change it.

## Architecture

Next.js 14 App Router, TypeScript, Tailwind 3, Framer Motion, HTML Canvas, KaTeX. No backend.

```
lib/content.ts          ALL text content (single source of truth). Citations written inline as {{n}}.
lib/text.ts             word/sentence counters + assertCompliance()
lib/canvas.ts           canvas helpers: fitCanvas, print hooks (beforeprint freeze), theme colours
lib/theme.ts            no-flash theme script
components/sections.tsx Every section component (About, Skills, ProjectArticle, MoreProjectArticle,
                        ProjectsIndex, ProjectsSection, Lab, Education, Career, Résumé, References, Cover).
                        Used by both the topic pages and /portfolio, so they stay identical.
components/Resume.tsx   one-page résumé (print sized in pt in globals.css)
components/viz/*        WaveField (hero ribbon), Lorenz (+ MiniLorenz), Airfoil (Joukowski potential flow),
                        PythagorasTree, IndoorRoute (A* demo for indoorability), Pipeline, StuntingUnits, MABacktest
components/HeroExplain  press-and-hold "fun fact" panel on the home hero (uses FIELD/fieldGeometry from WaveField)
components/Cursor.tsx   custom ∇ cursor (context modes, trail, click pulse); pointer:fine only
components/PortfolioButton.tsx  animated "View portfolio" button on home
components/PrintButton.tsx      PDF download link (PDF_HREF) + PortfolioPrintHelper (fixes cite links on /portfolio)
app/page.tsx            home: hero (wave field, name, portrait), university logo strip, View portfolio button
app/<topic>/page.tsx    about, skills, projects, projects/[id], lab, education, career, resume, references
app/portfolio/page.tsx  everything on one page; source of the PDF
app/globals.css         theme variables (light/dark), cursor, buttons, résumé sheet, full @media print stylesheet
public/                 portrait.webp, logos/*.svg (Wikimedia Commons; Columbia is CC BY-SA 4.0), the PDF
scripts/export-pdf.ps1  PDF generator
```

### Print and PDF notes

- Tailwind `sm`, `md` and `lg` also match `print` (raw media queries in `tailwind.config.ts`), so the PDF keeps the desktop grid.
- Canvases draw a static light frame on `beforeprint`. The navy Lorenz band prints light.
- Expandables print open, and reveal animations are forced visible.
- `#resume` gets its own page. `#skills`, `#projects`, `#education`, `#career` and `#references` start new pages.
- After layout or text changes, confirm the résumé is still one page.

## Owner preferences (decided in conversation; keep them)

**Visual style**
- Minimalist Swiss/editorial look. Warm off-white `#F8F7F4`, ink `#161616`, cobalt `#3459C7`, thin grey rules.
- Fonts: Space Grotesk, Inter, IBM Plex Mono.
- Light theme by default, with a dark toggle. Print is always light.
- All artwork is generated by code. No stock or AI images.

**Wording and labels**
- No em dashes anywhere in visible text. Use commas, colons, "to", or " · ".
- No section numbers, no "§", and no numbering on nav items, projects or skills.
- Bracket-style mono links: `[About]`.
- Concise, non-redundant copy. The owner pushes back on long or repeated text.

**Navigation and home page**
- The top nav is centered with no logo or mark at top left.
- The home page is only: hero, university strip, a single "View portfolio" button, and the footer directly under it.
- The university strip uses grayscale logos plus names (UF logo only, since it is a wordmark).

**Facts to display**
- GPA is shown as **"4.0 GPA"**, with no "institutional" qualifier. Do not show the cumulative GPA anywhere.
- Dean's List: **Spring and Fall 2026**.
- All coursework is "completed", so there is no status column. Intermediate Algebra is removed.
- Experience entries have no dates.
- No live link for Campus-Connect.
- Featured projects: **Environmental Health Intelligence**, **Early Childhood Stunting Research**, **indoorability**. More projects: **Quant Trader**, **Campus-Connect**.
- indoorability is described as helping blind and visually impaired people navigate indoor spaces.

**Interactions**
- Cursor: dot plus ∇ that changes by context (filled over links, ↻ over draggable figures, ⇆ over sliders, faded over text), with a fast-motion trail and idle sway.
- Hero hint text reads "hold here for a fun fact". The panel ends with: "I built this with the same kind of wave math NASA uses to turn raw satellite signals into clear pictures of Earth's air and oceans."

## Accuracy rules (do not break)

- Never fabricate achievements, results, screenshots or claims.
- The stunting manuscript is a **research manuscript**, not peer-reviewed or published. The owner is coauthor and corresponding author; do not imply sole authorship.
- Environmental Health Intelligence is not clinically validated.
- Quant Trader generated no profits and was not used by NASA. Its chart uses synthetic data and is labeled that way.
- The airfoil and indoor-route figures are labeled illustrative.
- The fun-fact line must stay "the same kind of wave math". The site does not process NASA satellite data.
- Do not expose the owner's student ID, date of birth, home address, phone number or recommendation letters.
- Keep TikTok Shop work off the portfolio: research and software come first.

## Gotchas

- Files are mixed LF/CRLF. When doing text replacement from PowerShell, handle both.
- Wikimedia rate-limits scripted downloads (HTTP 429).
- `next-env.d.ts` is generated; ignore changes to it.
- `.env.local` (Vercel OIDC token) and `.vercel/` are git-ignored. Never commit them.

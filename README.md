# Aira Jena, portfolio

Next.js 16 (App Router, fully static), React 19, TypeScript, plain CSS, matter-js for physics and shiki for code highlighting at build time. There is no backend and there are no environment variables. Vercel Web Analytics counts page views on the deployed site.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the build
npm run typecheck
```

## Where the content lives

| To change | Edit |
| --- | --- |
| Name, links, status, the timeline under the hero | `lib/site.ts` |
| Case studies (company, open source, personal) | `lib/cases/work.ts`, `lib/cases/oss.ts`, `lib/cases/personal.ts` |
| The big figure, line and colour on each project card | `lib/present.ts` |
| The drawing on each project card, and the model on its case page | `components/viz/Viz.tsx`, `components/case/Exhibit.tsx` |
| Fun projects | `lib/fun.ts` |
| Blog posts | `lib/blog.ts` |
| Experience, skills, achievements, certifications, quotes | `lib/about.ts` |
| Photo and resume | `public/about/aira.webp`, `public/Aira_Jena_Resume.pdf` |

Adding an entry to the cases or posts file creates its page, sitemap entry and search text.

## Ping, the black island

Ping answers from the site's own text. `lib/ask-index.ts` turns the content into passages, `/ask.json` serves them as a static file, and `lib/ask.ts` ranks them in the browser with BM25. It quotes the best passage and links to it. It never generates text, so it needs no API key and cannot invent an answer.

## Design tokens and breakpoints

Colours, fonts and spacing are CSS variables at the top of `app/globals.css`. Layout changes at 1100, 960, 860, 680, 520 and 400 px, with separate rules for short laptops and phones held sideways. Below 860 px Ping moves to the bottom of the screen.

At the end of the home page Ping opens by itself, and "Surprise me" tells one of the engineering notes in `lib/secrets.ts`.

`components/Goo.tsx` is the sticky button, used on the two large case cards and in the contact block. `lib/goo.ts` holds the strands and the shader.

The Comfort menu controls motion, sound and Ping. Sound starts on, but browsers keep a page silent until the first click. Motion starts off for visitors whose system asks for reduced motion.

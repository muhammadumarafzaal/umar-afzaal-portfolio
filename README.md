# Muhammad Umar Afzaal: portfolio

A 3D portfolio for an AI Engineer working on agentic systems, RAG and LLMOps. It includes an assistant that answers questions from verified facts only.

![The home page: a metallic loop beside the headline "Building Intelligent Systems. Engineering the Future."](app/opengraph-image.png)

## What's inside

**Three WebGL scenes, each about the work**

| Scene | What it shows |
| --- | --- |
| Hero loop | A Möbius strip of 168 metal blades with light running round it, for the retrieve, check and retry loop these agents share |
| Systems network | Seven linked areas of work. Hover, click or use the buttons to see where each was used |
| Project wheel | A narration chain for Isnad AI, a codebase with one broken block for PatchPilot, a heartbeat of graded chunks for ClinicAI, and a locking shell for SafeHire |

**Ask Umar's AI Assistant**

- Streams answers from Claude through a server route. The key never reaches the browser.
- Without a key, or if the provider fails, it answers from the same knowledge base without a model.
- Says "I can't confirm that" for anything outside the knowledge base.
- Protected by same-origin checks, Zod validation, body limits, per-visitor rate limits, a daily cap and prompt-injection screening.

## Run it

Needs Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

No configuration is required. To turn on live AI answers or email delivery, copy `.env.example` to `.env.local` and fill in what you need.

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit, API and browser tests against the last build, so run `npm run build` first |
| `npm run stills` | Re-renders the no-WebGL images and social preview from a running dev server |

## Change the content

- `lib/portfolio.ts` holds every fact on the page: profile, projects, metrics, skills and experience.
- `lib/knowledge.ts` builds the assistant's knowledge base from it, and adds architecture notes from each project's README.

Update these files and both the page and the assistant follow. Don't add a figure you can't trace to a source.

## Structure

```
app/                 Routes, metadata, API endpoints (chat, contact)
components/three/    WebGL scenes and shared lighting
components/sections/ Page sections
components/chat/     Assistant UI and streaming client
lib/                 Content, knowledge base, validation, rate limiting
tests/               Unit, API and browser tests, plus a local mock of the Claude API
```

## Performance and accessibility

- Scenes load only when they are near the viewport and pause when they leave it.
- Without WebGL, rendered stills take their place. With reduced motion, scenes hold still.
- All content is HTML, so nothing depends on the 3D scenes.
- Automated axe checks run at three screen sizes.

Built with Next.js, React Three Fiber, Tailwind CSS, Framer Motion and the Anthropic SDK.

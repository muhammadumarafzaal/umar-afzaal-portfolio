# Muhammad Umar Afzaal: portfolio

A 3D portfolio for an AI Engineer working on agentic systems, RAG and LLMOps. It includes an assistant that answers questions from verified facts only.

![The home page: a metallic loop beside the headline "Building Intelligent Systems. Engineering the Future."](app/opengraph-image.png)

## What's inside

**Three WebGL scenes, each about the work**

| Scene | What it shows |
| --- | --- |
| Hero loop | A Möbius strip of 168 metal blades with light running round it, for the retrieve, check and retry loop these agents share |
| Systems network | Seven linked areas of work. Hover, click or use the buttons to see where each was used |
| Project wheel | A narration chain for Isnad AI, a codebase with one broken block for PatchPilot, lines of code that turn into a voice waveform for CodeMind AI, a heartbeat of graded chunks for ClinicAI, a conversation for ChatVerse, and a locking shell for SafeHire |

**Ask Umar's AI Assistant**

- Streams answers from NVIDIA Nemotron 3.5 Super VL, through OpenRouter and a server route. The key never reaches the browser.
- Without a key, or if the provider fails, it answers from the same knowledge base without a model.
- Says "I can't confirm that" for anything outside the knowledge base.
- Protected by same-origin checks, Zod validation, body limits, per-visitor rate limits, a daily cap and prompt-injection screening.

**Every GitHub repository, kept up to date**

The slider reads the public GitHub API on the server and refreshes about every ten minutes. A new public repository appears by itself. Its text comes from the GitHub description, or from the first useful sentence of its README. If GitHub can't be reached, visitors keep seeing the last good list.

## Run it

Needs Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
```

No configuration is required. To turn on live AI answers or email delivery, copy `.env.example` to `.env.local` and fill in what you need.

### Turn on live AI answers

Create a key at [openrouter.ai/keys](https://openrouter.ai/keys) and set `OPENROUTER_API_KEY` in `.env.local` and in the hosting provider's environment variables. The default model is `nvidia/nemotron-3.5-super-vl:free`; `OPENROUTER_MODEL` changes it.

The free model has a daily request limit, and NVIDIA logs what is sent to it, so the chat asks visitors not to share personal details. Past the limit, answers come from the knowledge base. To use Claude, set `ANTHROPIC_API_KEY` and leave the OpenRouter key empty.

### Receive contact messages by email

1. Create a free account at [resend.com](https://resend.com) **with the address that should receive the messages**. Until you verify a domain, Resend only delivers to that address.
2. Create an API key with "Sending access".
3. Set `RESEND_API_KEY` in `.env.local`, and in the hosting provider's environment variables, then restart or redeploy.

Replying to a message answers the visitor directly. Without a key, the form offers visitors a prefilled email instead.

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit, API and browser tests against the last build, so run `npm run build` first |
| `npm run stills` | Re-renders the no-WebGL images and social preview from a running dev server |

## Change the content

- `lib/portfolio.ts` holds every fact on the page: profile, hero titles, projects, smaller builds, research, final-year project, skills and experience.
- `lib/knowledge.ts` builds the assistant's knowledge base from it, and adds architecture notes from each project's README.
- `public/Muhammad-Umar-Afzaal-CV.pdf` is the CV download. Replace the file to update it.
- `lib/github.ts` loads the repository slider. `lib/repos.json` is the saved copy used if GitHub is down during a build.

Update these files and both the page and the assistant follow. Don't add a figure you can't trace to a source.

## Structure

```
app/                 Routes, metadata, API endpoints (chat, contact)
components/three/    WebGL scenes and shared lighting
components/sections/ Page sections
components/chat/     Assistant UI and streaming client
lib/                 Content, knowledge base, validation, rate limiting
tests/               Unit, API and browser tests, plus a local mock of the OpenRouter, Claude and Resend APIs
```

## Performance and accessibility

- Scenes load only when they are near the viewport and pause when they leave it.
- Without WebGL, rendered stills take their place. With reduced motion, scenes hold still.
- All content is HTML, so nothing depends on the 3D scenes.
- Automated axe checks run at three screen sizes.

Built with Next.js, React Three Fiber, Tailwind CSS, Framer Motion and NVIDIA Nemotron on OpenRouter.
Portfolio Deployed Link:https://umar-afzaal-portfolio.vercel.app/

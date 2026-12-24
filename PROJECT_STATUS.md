# Project status

Last updated: 24 December 2026

| Area | Status |
| --- | --- |
| Site, 3D scenes, assistant, GitHub slider, CV download | Done |
| Lint, types, production build | Passing |
| Tests at desktop, tablet and phone sizes | Passing. Three are skipped as not applicable at that size |
| Contact email | Tested against a local mock. **Needs a Resend key to send for real**, see the README |
| Assistant with a real Claude key | **Not tested.** The live path was tested against a local mock only |
| Final-year project | Shown as "In progress". Add its title and details in `lib/portfolio.ts` |
| Vercel deployment | **Waiting for a Vercel sign-in** |

## Deploy to Vercel

```bash
npx vercel login
npx vercel link --project umarafzaal
npx vercel env add RESEND_API_KEY production      # contact form emails
npx vercel env add ANTHROPIC_API_KEY production   # optional, turns on live answers
npx vercel --prod
```

Before turning on live answers, set a spend limit in the Claude Console. For rate limits that hold across Vercel instances, add the two Upstash variables from `.env.example`.

## Measured

On a laptop with Intel HD 620 graphics, against a local production build at 1440 x 900: about 60 fps in the hero, the CodeMind AI and ChatVerse scenes, and the GitHub section.

## Figures to reconcile

The site uses the resume's numbers. Two differ from the public READMEs:

- Isnad AI, Roman Urdu Recall@10 before: the site says 0.17, the README says 0.20.
- SafeHire tests: the site says 44 of 44, the README badge says 43 of 43.

## Known limits

- React Three Fiber logs a `THREE.Clock` deprecation warning. It is harmless and needs an upstream fix.
- LinkedIn blocks automated checks, so that link was not verified.

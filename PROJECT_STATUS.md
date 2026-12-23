# Project status

Last updated: 24 December 2026

| Area | Status |
| --- | --- |
| Site, three 3D scenes, assistant, contact form | Done |
| Lint, types, production build | Passing |
| Tests at desktop, tablet and phone sizes | 72 passed, 3 skipped as not applicable |
| Assistant with a real Claude key | **Not tested.** The live path was tested against a local mock only |
| Contact email delivery | **Not tested.** Needs a Resend key. Until then the form offers a prefilled email |
| GitHub repository | **Blocked.** GitHub CLI is not signed in |
| CI workflow | **Not run yet.** It starts on the first push |
| Vercel deployment | **Blocked.** No Vercel sign-in |

## Publish to GitHub

```bash
gh auth login
gh repo create umar-afzaal-portfolio --public --source . --push --description "Premium 3D AI Engineer Portfolio | Agentic AI, LLMOps, RAG & Full-Stack Engineering."
```

## Deploy to Vercel

```bash
npx vercel login
npx vercel link --project umarafzaal
npx vercel env add ANTHROPIC_API_KEY production   # optional, turns on live answers
npx vercel --prod
```

Before turning on live answers, set a spend limit in the Claude Console. For rate limits that hold across Vercel instances, add the two Upstash variables from `.env.example`.

## Measured

On a laptop with Intel HD 620 graphics, against a local production build:

- 56 to 57 fps in every scene at 1440 x 900
- Largest contentful paint about 0.26 s, usually. Expect more over a real network
- 629 KB transferred for the first view

## Figures to reconcile

The site uses the resume's numbers. Two differ from the public READMEs:

- Isnad AI, Roman Urdu Recall@10 before: the site says 0.17, the README says 0.20.
- SafeHire tests: the site says 44 of 44, the README badge says 43 of 43.

## Known limits

- React Three Fiber logs a `THREE.Clock` deprecation warning. It is harmless and needs an upstream fix.
- LinkedIn blocks automated checks, so that link was not verified.

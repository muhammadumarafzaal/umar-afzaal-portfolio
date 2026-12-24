# Development plan

## Idea

Umar's agents share one pattern: act, check the result, correct, repeat. Corrective RAG retries weak searches, Self-RAG re-checks answers, and PatchPilot diagnoses failed fixes. The site is built on that loop and on measured evidence, not adjectives.

## Phases

1. **Foundation:** content model, design tokens, security headers.
2. **3D scenes:** hero loop, systems network, project wheel.
3. **Sections:** project evidence graphics, experience, toolkit, contact.
4. **Assistant:** knowledge base, streaming API, abuse protection, chat UI.
5. **Quality:** tests, accessibility, performance, fallbacks.
6. **Second round:** rotating titles, CodeMind AI and ChatVerse, more builds, research, GitHub slider, CV download.
7. **Release:** GitHub repository, Vercel deployment.

## Decisions

| Decision | Reason |
| --- | --- |
| Whole knowledge base in a cached system prompt, no vector search | It is only a few thousand tokens. Retrieval would add a way to miss facts |
| Keyword matching for the no-key fallback | It returns prewritten answers word for word, so it can't invent anything |
| Repository list loaded on the server and refreshed every ten minutes | Visitors never hit GitHub's rate limit, and a failed refresh keeps the last good page |
| Research shown as reports and a replication | They are course work. Calling them publications would be untrue |
| GSAP left out | Framer Motion, Lenis and the render loop cover all the motion |
| Light sprites instead of a bloom pass | Keeps scenes near 60 fps on integrated graphics |
| Labels drawn in HTML over the canvas | Drei's `Html` threw errors when unmounted under React 19.3 |
| Scenes pause off screen but stay mounted | Avoids recompiling shaders when scrolling back |
| `script-src 'unsafe-inline'` in the CSP | Static Next.js pages inline their bootstrap script, so nonces would force dynamic rendering |

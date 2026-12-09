# fdai-portfolio

Accessible static catalogue and case-study site for the FDAI project portfolio.

**Status:** Architecture and manifest proposal; no site implementation or results yet. Target organization `forward-deployed-ai-lab`; current owner `marmigrace`.

Use TypeScript 5, Node.js 22, pnpm, Next.js App Router, MDX, Tailwind, Mermaid, Playwright and axe. Generate catalogue/pages from validated YAML manifests; do not duplicate project metadata or invent status/results. Use GitHub metadata only at build time with a dated cached fallback. Review architecture, ADRs, schemas, threat model, and roadmap before implementation.
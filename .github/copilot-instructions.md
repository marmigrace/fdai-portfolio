# Repository instructions

Read [AGENTS.md](../AGENTS.md) first, starting with its Start here section.

Review architecture, manifest schema, ADRs, accessibility/security threat model, and roadmap before writing site code. Use TypeScript 5 strict mode, Node.js 22, pnpm, Next.js App Router and MDX; Tailwind and Mermaid are not used. Validate manifests against `contracts/project-manifest.schema.json`; project metadata has one source of truth.

Build static pages from manifests and case studies. GitHub API calls happen at build time with clearly dated cached fallback data; no private tenant/subscription/identity information. Project status, evidence, evaluation and security reports must be verified, not promotional. Require accessible semantics, Playwright E2E, axe checks, link checks, strict typing. Do not invent benchmark results or claim completion without evidence.
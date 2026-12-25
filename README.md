<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
  <img src="assets/readme/hero-light.svg" width="100%" alt="FDAI Portfolio, part of the Forward-Deployed AI Lab: an accessible static catalogue and case-study site for nine AI engineering projects. Validated YAML manifests and MDX build a static site that is checked for accessibility and links.">
</picture>

<h1 align="center">FDAI Portfolio</h1>

<p align="center">
  <img src="https://img.shields.io/badge/lab-Forward--Deployed%20AI-2B6A8F?style=flat-square" alt="Forward-Deployed AI Lab">
  <img src="https://img.shields.io/badge/status-first%20slice%2C%20synthetic-B26B00?style=flat-square" alt="Status: first slice, synthetic data">
  <img src="https://img.shields.io/badge/data-synthetic%20only-A0473A?style=flat-square" alt="Data: synthetic only">
  <img src="https://img.shields.io/badge/project-FDAI%20Portfolio-5B6773?style=flat-square" alt="Project: FDAI Portfolio">
</p>

**Every lab project in one honest catalogue, with the evidence on show.**

**Status:** Active. The first slice is built: a validated manifest catalogue and one clearly labelled synthetic case study. Nothing is published or hosted, and no real project evidence is shown yet.

> Target organisation `forward-deployed-ai-lab`, current owner `marmigrace`. The roadmap below is the plan, not a result.

*Where it's heading:* a living showcase where a case study appears only when the evidence behind it exists. No evidence, no case study, however nicely I ask.

## Contents

- [Why this exists](#why-this-exists)
- [How it will work](#how-it-will-work)
- [Guardrails](#guardrails)
- [Planned stack](#planned-stack)
- [Roadmap](#roadmap)
- [Getting started](#getting-started)
- [Repository map](#repository-map)
- [Under the hood](#under-the-hood)
- [Checks](#checks)
- [Contributing](#contributing)
- [Security](#security)
- [Licence](#licence)
- [Part of the Forward-Deployed AI Lab](#part-of-the-forward-deployed-ai-lab)

## Why this exists

Portfolio sites rot. Status badges go stale, metrics get rounded up and the site says "production-ready" about something that was a weekend spike.

This site is generated from validated YAML manifests and MDX, so nothing is typed twice. Status and results must cite evidence and limitations, and a case study only appears when the evidence exists.

## How it will work

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/diagrams/readme-flow-dark.excalidraw.svg">
  <img alt="Flow from left to right: YAML manifests and MDX, then schema validation, then GitHub metadata fetched at build and cached, then static Next.js pages, then Playwright, axe and link checks." src="./docs/diagrams/readme-flow-light.excalidraw.svg">
</picture>

The first slice validates one synthetic manifest and generates the project catalogue and one case study. It then verifies the result with Playwright and axe.

## Guardrails

- Never duplicate project metadata or invent status or results.
- No private tenant, subscription or identity data.
- The build token has minimum read scope, and the client needs no GitHub credentials.
- Accessible semantic components, keyboard and axe tests and link validation.
- Case studies mark unfinished work and never invent metrics.

## Planned stack

TypeScript 5, Node.js 22, pnpm, Next.js App Router (static export), MDX, Vitest, Playwright and axe. Tailwind and Mermaid from the original plan are not used: the site uses plain CSS and static diagrams. They stay later options (see [ADR 0001](docs/adr/0001-language-framework.md)).

## Roadmap

| | Milestone |
|---|---|
| **M1** | Review manifest schema, content model, privacy, accessibility baseline, ADRs and hosting |
| **M2** | Configure Next.js/pnpm/MDX, devcontainer, static build, cached GitHub metadata, CI and link/a11y checks |
| **M3** | First slice: validate one synthetic manifest, generate project catalogue and one case study, verify with Playwright/axe |
| **M4** | Add remaining project manifests/case studies only as evidence exists; publish demos and measured reports; verify all links and accessibility |

Full breakdown: [milestones](docs/roadmap/milestones.md).

## Getting started

Needs Node.js 22 or later. pnpm is pinned in `package.json`.

```sh
corepack enable
pnpm install
pnpm dev      # local dev server
pnpm build    # static export to out/, no credentials needed
```

Manifests live in `content/projects/`, case studies in `content/case-studies/`. A manifest must satisfy the [contract](contracts/project-manifest.schema.json), carry only public data and use public https links. Missing, failed or stale (over 180 days) evidence shows as **Incomplete**, whatever status the manifest claims. Evidence dates in `content/` are fixtures: refresh `checkedOn` (and `fetchedOn` in `content/github-metadata.json`) before they age out, which the demo does around 17 June 2027. Unit tests use a fixed date, so they do not drift.

Limits: manifest strings are capped at 2000 characters, and `caseStudy` must match `^fdai-[a-z0-9-]+$` and name an existing MDX file. Links in MDX must be public https, a `#fragment` or a known internal path; other schemes are rejected and render as plain text.

MDX content is repo-authored and trusted only through an allowlist plus PR review: only plain Markdown and `<a>`/`<img>` elements are allowed, JavaScript expressions, imports/exports, event handlers and spread attributes fail the unit tests, and the case studies currently use plain Markdown only. The private-data checks on manifests are heuristics, not proof.

Hosting assumption: the site is served from the root of a host. Links are root-absolute and no `basePath` is set, so a subpath host (for example a project page on GitHub Pages) needs a decision first.

## Repository map

| Read | Why |
|---|---|
| [Solution overview](docs/architecture/solution-overview.md) | Goal, components, data flow and boundaries |
| [Architecture decisions](docs/adr/) | Language, persistence, deployment, observability, contracts |
| Contracts | [`project-manifest.schema.json`](contracts/project-manifest.schema.json) |
| [Threat model](docs/threat-model/README.md) | Trust boundaries and risks |
| [Case study requirements](docs/case-study/README.md) | What a published case study must show |
| Runbooks | [site publication](docs/runbooks/site-publication.md) |
| [Contributing](CONTRIBUTING.md) | How to propose changes |
| [Security](SECURITY.md) | How to report issues |

## Under the hood

Five design decisions are already written down as proposed ADRs:

| Decision | What was chosen |
|---|---|
| [Front-end stack](docs/adr/0001-language-framework.md) | TypeScript 5 strict mode, Node.js 22, pnpm and Next.js App Router |
| [Content source of truth](docs/adr/0002-persistence.md) | Version-controlled YAML project manifests and MDX are canonical |
| [Deployment](docs/adr/0003-deployment.md) | Static export to GitHub Pages or Azure Static Web Apps where supported |
| [Build and site observability](docs/adr/0004-observability.md) | CI records build/test/a11y/link results and artifact version |
| [Manifest and page contracts](docs/adr/0005-contracts.md) | JSON Schema validates YAML manifests |

Quality gates are already in `.github/workflows/`: CI, CodeQL code scanning, container image scanning and a release workflow. Most jobs only do real work once code exists. A dev container, Docker Compose file and `.env.example` are ready for local development.

## Checks

Run `python3 scripts/check.py` before you push. It runs the same steps as CI: `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test --run` (Vitest), `pnpm test:e2e` (Playwright) and `pnpm test:a11y` (axe), plus the proposal-file and Markdown link checks. The Playwright steps use Google Chrome. Individual steps are also `make lint`, `make typecheck`, `make test`.

## Contributing

Changes start as an issue, raised through intake. Then open a draft pull request that closes it with `Closes #n`, after running `python3 scripts/check.py`. [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) have the rules.

## Security

[SECURITY.md](SECURITY.md) says how to report a suspected vulnerability.

## Licence

No licence is granted. All rights reserved.

## Part of the Forward-Deployed AI Lab

Nine small, honest projects that show how AI gets deployed inside an enterprise: governed, measured and safe to run.

| | Project | What it shows |
|---|---|---|
|  | [Enterprise RAG](https://github.com/marmigrace/fdai-enterprise-rag) | Policy answers with verified citations |
|  | [Agentic Workflows](https://github.com/marmigrace/fdai-agentic-workflows) | Durable investigations, human-approved writes |
|  | [Multi-Agent Research](https://github.com/marmigrace/fdai-multi-agent-research) | Cited reports; does more agents help? |
|  | [LLM Evaluation](https://github.com/marmigrace/fdai-llm-evaluation) | Reproducible evals for RAG and agents |
|  | [AI Gateway](https://github.com/marmigrace/fdai-ai-gateway) | One governed front door to model APIs |
|  | [AI FinOps](https://github.com/marmigrace/fdai-ai-finops) | What AI costs, and what it delivered |
|  | [Incident Investigator](https://github.com/marmigrace/fdai-incident-investigator) | Read-only, evidence-backed incident analysis |
|  | [Enterprise Integration](https://github.com/marmigrace/fdai-enterprise-integration) | Event-driven contract processing |
| ⭐ | **FDAI Portfolio** | The catalogue and case studies for all nine |

---

<p align="center"><img src="assets/readme/obie-and-yuki.png" width="120" alt="Cartoon sticker of two long-haired dachshunds peeking over a laptop that shows a green tick: Yuki, cream with red speckles, on the left and Obie, black and tan, on the right. AI-generated with Gemini."><br><sub>Code review by Yuki (left) and Obie (right). Their approval process is mostly snacks. Illustration AI-generated with Gemini.</sub></p>

<p align="center"><a href="https://github.com/marmigrace"><img src="assets/readme/avatar.png" height="120" alt="Marmi's avatar, a marker caricature"></a><br><sub>Built by <a href="https://github.com/marmigrace">Marmi</a>: AI does the heavy lifting, plain code says pass or fail, and a person signs off.</sub></p>

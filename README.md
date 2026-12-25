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

**Status:** Active. The first slice works locally: it validates project manifests and builds a static catalogue with one case study. Both entries are synthetic examples. The site isn't published, and none of the nine lab projects is in it yet.

The target organisation is `forward-deployed-ai-lab` and the current owner is `marmigrace`.

*Where it's heading:* a living showcase where a case study appears only when the evidence behind it exists. No evidence, no case study, however nicely I ask.

## Contents

- [Why this exists](#why-this-exists)
- [How it works](#how-it-works)
- [Guardrails](#guardrails)
- [Stack](#stack)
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

This site is generated from validated YAML manifests and MDX, so nothing is typed twice. A project shows as complete only when its evidence is present, passing and recent, whatever status its manifest claims.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/diagrams/readme-flow-dark.excalidraw.svg">
  <img alt="Flow from left to right: YAML manifests and MDX, then schema validation, then GitHub metadata fetched at build and cached, then static Next.js pages, then Playwright, axe and link checks." src="./docs/diagrams/readme-flow-light.excalidraw.svg">
</picture>

The diagram shows the full design. This is what exists today:

| Step | Today | Planned |
|---|---|---|
| Content | Two synthetic manifests and one synthetic case study | The nine lab projects, as their evidence exists |
| Validation | An invalid manifest stops the build | |
| Evidence | Missing, failed or older than 180 days shows as **Incomplete** | |
| GitHub metadata | A dated file with synthetic values. The build doesn't call GitHub | Fetched when the site is built |
| Site | A static export in `out/` | Hosting on GitHub Pages or Azure Static Web Apps |
| Checks | Playwright, axe and link tests | |

## Guardrails

- Never duplicate project metadata or invent status or results.
- No private tenant, subscription or identity data. The checks for it are heuristics, not proof.
- The site needs no GitHub credentials.
- Case studies are plain Markdown. Scripts, imports and event handlers fail the tests.
- Accessible semantic components, with keyboard, axe and link tests.

## Stack

**In use:** TypeScript 5, Node.js 22, pnpm, Next.js with static export, MDX, Vitest, Playwright and axe.

**Later options:** Tailwind and Mermaid. The site uses plain CSS and static diagrams instead ([ADR 0001](docs/adr/0001-language-framework.md)).

## Roadmap

| | Milestone | State |
|---|---|---|
| **M1** | Manifest schema, content model, privacy, accessibility baseline, ADRs and hosting | Written. The ADRs are still marked Proposed, and hosting isn't decided |
| **M2** | Next.js and MDX setup, static build, cached GitHub metadata, CI and accessibility checks | Built. The metadata is a synthetic file |
| **M3** | First slice: a validated manifest, the catalogue and one case study | Built with synthetic content |
| **M4** | Real project manifests and case studies, demos and measured reports | Planned |

The full breakdown is in the [milestones](docs/roadmap/milestones.md).

## Getting started

You need Node.js 22 or later. `package.json` pins the pnpm version.

```sh
corepack enable
pnpm install
pnpm dev      # local dev server
pnpm build    # static export to out/, no credentials needed
```

To add a project, put a manifest in `content/projects/`. If it has a case study, put that in `content/case-studies/`. The manifest must satisfy the [contract](contracts/project-manifest.schema.json), carry only public data and use public https links.

The sample evidence is dated 20 December 2026, so the demo turns **Incomplete** in June 2027 unless `checkedOn` is refreshed.

The site must be served from the root of a host. A project page on GitHub Pages sits in a subfolder, so that needs a decision first.

## Repository map

| Read | Why |
|---|---|
| [`src/`](src/) and [`tests/`](tests/) | The site and its tests |
| [`content/`](content/) | The manifests, the case study and the cached metadata |
| [Solution overview](docs/architecture/solution-overview.md) | Goal, components, data flow and boundaries |
| [Architecture decisions](docs/adr/) | Language, persistence, deployment, observability, contracts |
| Contracts | [`project-manifest.schema.json`](contracts/project-manifest.schema.json) |
| [Threat model](docs/threat-model/README.md) | Trust boundaries and risks |
| [Case study requirements](docs/case-study/README.md) | What a published case study must show |
| [Site publication](docs/runbooks/site-publication.md) | What to check before the site is published |
| [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md) | How to propose changes and report issues |

## Under the hood

Five design decisions are written down as proposed ADRs. Some describe parts that aren't built yet:

| Decision | What was chosen |
|---|---|
| [Front-end stack](docs/adr/0001-language-framework.md) | TypeScript 5 strict mode, Node.js 22, pnpm and Next.js App Router |
| [Content source of truth](docs/adr/0002-persistence.md) | Version-controlled YAML project manifests and MDX are canonical |
| [Deployment](docs/adr/0003-deployment.md) | Static export to GitHub Pages or Azure Static Web Apps where supported |
| [Build and site observability](docs/adr/0004-observability.md) | CI records build/test/a11y/link results and artifact version |
| [Manifest and page contracts](docs/adr/0005-contracts.md) | JSON Schema validates YAML manifests |

## Checks

```sh
python3 scripts/check.py
```

This checks local Markdown links, installs the packages, then runs lint, types, unit tests, Playwright and axe. The browser tests use Google Chrome. CI repeats these steps on every pull request, except the link check, and adds a secret scan. CodeQL and container scanning are started by hand.

## Contributing

This is a solo-maintained repository. Raise an issue first, then open a pull request that closes it. Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md) before you start.

## Security

Report a suspected vulnerability privately, as [SECURITY.md](SECURITY.md) describes.

## Licence

Released under the [MIT License](LICENSE).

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

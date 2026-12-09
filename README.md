<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
  <img src="assets/readme/hero-light.svg" width="100%" alt="FDAI Portfolio, part of the Forward-Deployed AI Lab: an accessible static catalogue and case-study site for nine AI engineering projects. Proposal, no code yet. Validated YAML manifests and MDX build a static site that is checked for accessibility and links.">
</picture>

<h1 align="center">FDAI Portfolio</h1>

<p align="center">
  <img src="https://img.shields.io/badge/lab-Forward--Deployed%20AI-2B6A8F?style=flat-square" alt="Forward-Deployed AI Lab">
  <img src="https://img.shields.io/badge/status-proposal%2C%20no%20code%20yet-B26B00?style=flat-square" alt="Status: proposal, no code yet">
  <img src="https://img.shields.io/badge/data-synthetic%20only-A0473A?style=flat-square" alt="Data: synthetic only">
  <img src="https://img.shields.io/badge/project-FDAI%20Portfolio-5B6773?style=flat-square" alt="Project: FDAI Portfolio">
</p>

<p align="center">
  <a href="#why-this-exists">Why</a> ·
  <a href="#how-it-will-work">How it works</a> ·
  <a href="#guardrails">Guardrails</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#repository-map">Map</a> ·
  <a href="#part-of-the-forward-deployed-ai-lab">The lab</a>
</p>

**An accessible static catalogue and case-study site for the nine Forward-Deployed AI Lab projects.**

> **Status:** architecture and contract proposal; nothing is implemented yet. Target organisation `forward-deployed-ai-lab`; current owner `marmigrace`. Everything below is the plan, not a result.

## Why this exists

Portfolio sites rot. Status badges go stale, metrics get rounded up, and the site says "production-ready" about something that was a weekend spike.

This site is generated from validated YAML manifests and MDX, so nothing is typed twice. Status and results must cite evidence and limitations, and a case study only appears when the evidence exists.

## How it will work

```mermaid
flowchart LR
    A["YAML manifests<br/>and MDX"]
    B["Schema<br/>validation"]
    C["GitHub metadata<br/>at build, cached"]
    D["Static Next.js<br/>pages"]
    E(["Playwright, axe<br/>and link checks"])
    A --> B --> C --> D --> E
    classDef step fill:#E3EEF5,stroke:#2B6A8F,color:#14202B
    classDef ok fill:#E2F2EA,stroke:#2E7D5B,color:#14202B
    class A,B,C,D step
    class E ok
```

**First slice:** Validate one synthetic manifest, generate the project catalogue and one case study, and verify it with Playwright and axe.

## Guardrails

- Never duplicate project metadata or invent status or results.
- No private tenant, subscription or identity data.
- The build token has minimum read scope; the client needs no GitHub credentials.
- Accessible semantic components, keyboard and axe tests, and link validation.
- Case studies mark unfinished work and never invent metrics.

## Planned stack

TypeScript 5 · Node.js 22 · pnpm · Next.js App Router · MDX · Tailwind · Mermaid · Playwright · axe

Review the architecture, ADRs, contracts, threat model and milestones before implementing.

## Roadmap

| | Milestone |
|---|---|
| **M1** | Review manifest schema, content model, privacy, accessibility baseline, ADRs and hosting |
| **M2** | Configure Next.js/pnpm/MDX, devcontainer, static build, cached GitHub metadata, CI and link/a11y checks |
| **M3** | First slice: validate one synthetic manifest, generate project catalogue and one case study, verify with Playwright/axe |
| **M4** | Add remaining project manifests/case studies only as evidence exists; publish demos and measured reports; verify all links and accessibility |

Full breakdown: [milestones](docs/roadmap/milestones.md).

## Repository map

| Read | Why |
|---|---|
| [Solution overview](docs/architecture/solution-overview.md) | Goal, components, data flow and boundaries |
| [Architecture decisions](docs/adr/) | Language, persistence, deployment, observability, contracts |
| Contracts | [`project-manifest.schema.json`](contracts/project-manifest.schema.json) |
| [Threat model](docs/threat-model/README.md) | Trust boundaries and risks |
| [Case study requirements](docs/case-study/README.md) | What a published case study must show |
| Runbooks | [site publication](docs/runbooks/site-publication.md) |
| [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) | How to propose changes and report issues |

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

<p align="center"><sub>Built by <a href="https://github.com/marmigrace">Marmi</a>: AI does the heavy lifting, plain code says pass or fail, and a person signs off.</sub></p>

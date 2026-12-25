# Solution overview

## Goal
Publish an accessible, evidence-based catalogue and case studies for the nine FDAI repositories, generated from validated manifests and MDX.

## Build/data flow
YAML manifests + MDX -> schema validation -> optional GitHub API metadata fetch at build time -> dated cached fallback if unavailable -> generated Next.js static pages. Client runtime should not require GitHub credentials. Static diagrams, reports, demos and screenshots are linked from content (no Mermaid; see ADR 0001).

## Trust and accessibility
No private tenant, subscription or identity data. GitHub build token minimum read scope. Treat MDX as trusted repository content and validate external URLs. Use accessible semantic components, keyboard/axe tests, Playwright flows, and link validation. Status/results must cite evidence and limitations.
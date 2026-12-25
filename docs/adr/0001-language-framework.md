# ADR 0001: Front-end stack
Status: Proposed. TypeScript 5 strict mode, Node.js 22, pnpm and Next.js App Router; authored case studies in MDX; plain CSS and static diagrams. Amended 2026-12-26 (see Amendment); Tailwind and Mermaid are not used.

## Amendment (2026-12-26)

The original decision named MDX, Tailwind and Mermaid. The merged first slice matches the amended decision:

- Styling is plain CSS in `src/app/globals.css`. Tailwind is not a dependency in `package.json`.
- Diagrams are static files in `docs/diagrams/` (SVG and Excalidraw source). Mermaid is not a dependency.
- MDX is used for authored case studies. Its allowlist is described in the README.

Reason: the first slice is a small static catalogue. It has no need for a utility-class build step or a client-side diagram runtime, and dropping them keeps the dependency and CI surface smaller.

Later options: Tailwind CSS and Mermaid stay open if a later milestone needs them. Adopting either requires a new dated amendment to this ADR and a passing `pnpm install --frozen-lockfile`.

Consequences: styling and diagram updates are manual. Changing a diagram means editing its Excalidraw source and re-exporting the SVG.

SHELL := /bin/bash
.PHONY: bootstrap lint typecheck test test-integration eval build security-scan
bootstrap:
	corepack enable && pnpm install
lint:
	pnpm lint
typecheck:
	pnpm typecheck
test:
	pnpm test --run
test-integration:
	pnpm test:e2e
eval:
	pnpm test:a11y
build:
	pnpm build
security-scan:
	pnpm audit --audit-level high
SHELL := /bin/bash
.PHONY: bootstrap lint typecheck test test-integration eval up down build security-scan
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
up:
	docker compose up --build
down:
	docker compose down --remove-orphans
build:
	pnpm build
security-scan:
	pnpm audit --audit-level high
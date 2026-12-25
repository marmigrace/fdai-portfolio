# Site publication runbook

The site is built, with synthetic content only. It isn't published, and hosting isn't decided.

## Check the site before publishing

```sh
pnpm install --frozen-lockfile
pnpm test --run            # manifests, evidence rules, content links
pnpm build                 # static export to out/
pnpm test:e2e              # browser tests, on a fresh build
pnpm test:a11y             # axe accessibility tests, on a fresh build
python3 scripts/check.py   # all of the above, plus lint, types and Markdown links
```

An invalid manifest fails the build.

Then check these by hand:

- Look through `out/` for private tenant, subscription or identity details. The automated privacy checks are heuristics, not proof.
- Publish only verified project status and measured evidence.

## GitHub metadata

`content/github-metadata.json` is a cached file with synthetic values. The build makes no GitHub call and needs no token. The site marks the file as stale once it is more than 30 days past its `fetchedOn` date.

If live metadata is added later, fetch it at build time with a read-only token that has the least access it needs. Fall back to a dated cached copy if GitHub can't be reached.

## Hosting

The site must be served from the root of a host. A GitHub Pages project page sits in a subfolder, so that needs a decision first.

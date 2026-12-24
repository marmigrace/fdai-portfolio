import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { assessEvidence, type Assessment } from "./evidence";
import { parseManifest, type Manifest } from "./manifest";

const CONTENT = join(process.cwd(), "content");

export interface CatalogueItem {
  manifest: Manifest;
  assessment: Assessment;
}

/** Load and validate every manifest. Any invalid manifest throws, so the build fails. */
export function loadCatalogue(
  now: Date = new Date(),
  dir = join(CONTENT, "projects"),
  caseStudyDir = join(CONTENT, "case-studies"),
): CatalogueItem[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".yaml")).sort();
  if (!files.length) throw new Error(`No manifests found in ${dir}`);
  const seen = new Set<string>();
  return files.map((f) => {
    const manifest = parseManifest(parse(readFileSync(join(dir, f), "utf8")), f);
    if (seen.has(manifest.name)) throw new Error(`${f}: duplicate manifest name ${manifest.name}`);
    seen.add(manifest.name);
    if (manifest.caseStudy && !existsSync(join(caseStudyDir, `${manifest.caseStudy}.mdx`))) {
      throw new Error(`${f}: caseStudy ${manifest.caseStudy} has no matching file in content/case-studies/`);
    }
    return { manifest, assessment: assessEvidence(manifest, now) };
  });
}

export interface GithubMetadata {
  fetchedOn: string;
  note: string;
  stale: boolean;
  repos: Record<string, { defaultBranch: string; pushedAt: string }>;
}

/** Dated cached fixture only: no network call and no token. Older than 30 days counts as stale. */
export function loadGithubMetadata(now: Date = new Date()): GithubMetadata {
  const raw = JSON.parse(readFileSync(join(CONTENT, "github-metadata.json"), "utf8")) as Omit<GithubMetadata, "stale">;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.fetchedOn)) throw new Error("github-metadata.json: fetchedOn must be YYYY-MM-DD");
  const age = (now.getTime() - Date.parse(raw.fetchedOn)) / 86_400_000;
  return { ...raw, stale: age > 30 };
}

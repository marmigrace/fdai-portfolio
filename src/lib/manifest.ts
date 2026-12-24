import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import contract from "../../contracts/project-manifest.schema.json";
import { validateExternalUrl } from "./links";

/** Contract fields (contracts/project-manifest.schema.json) plus the site's own extra fields. */
export interface Manifest {
  name: string;
  status: "planned" | "in-progress" | "complete";
  synthetic: boolean;
  summary: string;
  caseStudy?: string;
  capabilities: string[];
  repositoryUrl: string;
  demoUrl?: string | null;
  architecture: { contextDiagram: string; containerDiagram?: string };
  evidence: {
    testStatus?: string;
    evaluationReport?: string;
    securityReport?: string;
    revision?: string;
    checkedOn?: string;
    commands?: string[];
    evidenceUrls?: string[];
    limitations?: string[];
  };
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validateContract = ajv.compile(contract);

const PRIVATE_KEY = /tenant|subscription|secret|token|password|credential|email|employer|client/i;
const PRIVATE_VALUE = [
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i,
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
  /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._-]{16,}/,
];

function findPrivate(node: unknown, path: string, out: string[]): void {
  if (typeof node === "string") {
    if (PRIVATE_VALUE.some((re) => re.test(node))) out.push(`${path}: value looks private`);
  } else if (Array.isArray(node)) {
    node.forEach((v, i) => findPrivate(v, `${path}[${i}]`, out));
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (PRIVATE_KEY.test(k)) out.push(`${path}.${k}: field name looks private`);
      findPrivate(v, `${path}.${k}`, out);
    }
  }
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

/** Validate a parsed manifest. Throws one error listing every problem, prefixed with the source file. */
export function parseManifest(input: unknown, source: string): Manifest {
  const errors: string[] = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error(`${source}: manifest must be an object`);
  }
  if (!validateContract(input)) {
    for (const e of validateContract.errors ?? []) errors.push(`${e.instancePath || "/"} ${e.message}`);
  }
  const m = input as Record<string, unknown>;
  const ev = (m.evidence ?? {}) as Record<string, unknown>;
  if (m.synthetic !== true) errors.push("synthetic must be true: only synthetic manifests are allowed in this slice");
  if (typeof m.summary !== "string" || !m.summary) errors.push("summary is required");
  for (const key of ["commands", "evidenceUrls", "limitations"]) {
    if (ev[key] !== undefined && !isStringArray(ev[key])) errors.push(`evidence.${key} must be a list of strings`);
  }
  const urls = [m.repositoryUrl, m.demoUrl, ...(isStringArray(ev.evidenceUrls) ? ev.evidenceUrls : [])];
  for (const u of urls) {
    if (typeof u === "string") {
      const problem = validateExternalUrl(u);
      if (problem) errors.push(problem);
    }
  }
  findPrivate(m, "manifest", errors.length ? [] : errors);
  if (errors.length) throw new Error(`${source}: ${errors.join("; ")}`);
  return input as Manifest;
}

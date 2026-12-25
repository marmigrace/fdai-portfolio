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

/** Longest string allowed anywhere in a manifest (keys and values). Checked before any other pattern runs. */
export const MAX_STRING_LENGTH = 2000;
const CASE_STUDY = /^fdai-[a-z0-9-]+$/;

const PRIVATE_KEY = /tenant|subscription|secret|token|password|credential|email|employer|client/i;
const PRIVATE_VALUE = [
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
  /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._-]{16,}/,
];

/**
 * Heuristic, not proof. Linear scan, no backtracking. A whitespace-free token is email-like when, after splitting on "@",
 * some part has a non-empty part before it and looks like "x.tld". This catches "@a@b.com" and "a@@b.com".
 */
function looksLikeEmail(text: string): boolean {
  return text.split(/\s+/).some((token) => {
    const parts = token.split("@");
    let seenText = false;
    for (let i = 0; i < parts.length - 1; i++) {
      if (parts[i] !== "") seenText = true;
      if (seenText && /[^\s@]\.[a-z]{2,}/i.test(parts[i + 1] as string)) return true;
    }
    return false;
  });
}

function tooLong(node: unknown, path: string, out: string[]): void {
  if (typeof node === "string") {
    if (node.length > MAX_STRING_LENGTH) out.push(`${path}: string too long (max ${MAX_STRING_LENGTH})`);
  } else if (Array.isArray(node)) {
    node.forEach((v, i) => tooLong(v, `${path}[${i}]`, out));
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k.length > MAX_STRING_LENGTH) out.push(`${path}: key too long (max ${MAX_STRING_LENGTH})`);
      tooLong(v, `${path}.${k.slice(0, 40)}`, out);
    }
  }
}

function collectStrings(node: unknown, out: string[]): void {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((v) => collectStrings(v, out));
  else if (node && typeof node === "object") Object.values(node).forEach((v) => collectStrings(v, out));
}

function findPrivate(node: unknown, path: string, out: string[]): void {
  if (typeof node === "string") {
    if (looksLikeEmail(node.normalize("NFKC")) || PRIVATE_VALUE.some((re) => re.test(node))) out.push(`${path}: value looks private`);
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
  tooLong(input, "manifest", errors);
  if (errors.length) throw new Error(`${source}: ${errors.join("; ")}`);
  if (!validateContract(input)) {
    for (const e of validateContract.errors ?? []) errors.push(`${e.instancePath || "/"} ${e.message}`);
  }
  const m = input as Record<string, unknown>;
  const ev = (m.evidence ?? {}) as Record<string, unknown>;
  if (m.synthetic !== true) errors.push("synthetic must be true: only synthetic manifests are allowed in this slice");
  if (typeof m.summary !== "string" || !m.summary) errors.push("summary is required");
  if (m.caseStudy !== undefined && !(typeof m.caseStudy === "string" && CASE_STUDY.test(m.caseStudy))) {
    errors.push("caseStudy must match ^fdai-[a-z0-9-]+$");
  }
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
  // Heuristic, not proof: an email split across two adjacent values ("user@" then "example.org"). URLs are skipped.
  const all: string[] = [];
  collectStrings(m, all);
  const vals = all.filter((v) => !/^https?:\/\//i.test(v)).map((v) => v.normalize("NFKC"));
  for (let i = 1; i < vals.length; i++) {
    const prev = vals[i - 1] as string;
    if (prev.includes("@") && looksLikeEmail(prev + (vals[i] as string))) {
      errors.push("manifest: adjacent values look private (email-like)");
      break;
    }
  }
  if (errors.length) throw new Error(`${source}: ${errors.join("; ")}`);
  return input as Manifest;
}

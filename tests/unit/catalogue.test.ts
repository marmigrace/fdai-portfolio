import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCatalogue, loadGithubMetadata } from "../../src/lib/catalogue";

const now = new Date("2026-12-25T00:00:00Z");

describe("repository content", () => {
  it("loads the synthetic catalogue with one case study", () => {
    const items = loadCatalogue(now);
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items.every((i) => i.manifest.synthetic)).toBe(true);
    expect(items.filter((i) => i.manifest.caseStudy)).toHaveLength(1);
    expect(items.find((i) => i.manifest.caseStudy)?.assessment.state).toBe("complete");
  });
  it("shows the planned entry as planned, not complete", () => {
    const planned = loadCatalogue(now).find((i) => i.manifest.status === "planned");
    expect(planned?.assessment.state).toBe("planned");
  });
  it("shows everything incomplete once evidence goes stale", () => {
    const later = new Date("2028-01-01T00:00:00Z");
    expect(loadCatalogue(later).some((i) => i.assessment.state === "complete")).toBe(false);
  });
  it("loads dated cached GitHub metadata", () => {
    const meta = loadGithubMetadata(now);
    expect(meta.fetchedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(meta.stale).toBe(false);
    expect(loadGithubMetadata(new Date("2027-06-01T00:00:00Z")).stale).toBe(true);
  });
  it("fails the build on an invalid manifest and names the file", () => {
    const dir = mkdtempSync(join(tmpdir(), "fdai-"));
    writeFileSync(join(dir, "bad.yaml"), "name: nope\n");
    expect(() => loadCatalogue(now, dir)).toThrow(/bad\.yaml/);
  });
  it("fails on an empty directory rather than rendering an empty catalogue", () => {
    expect(() => loadCatalogue(now, mkdtempSync(join(tmpdir(), "fdai-")))).toThrow(/no manifests/i);
  });
  const manifest = (name: string, extra = "") =>
    `name: ${name}\nstatus: planned\nsynthetic: true\nsummary: s\ncapabilities: []\nrepositoryUrl: https://example.com/r\narchitecture:\n  contextDiagram: d\nevidence: {}\n${extra}`;
  it("rejects duplicate manifest names with a clear error", () => {
    const dir = mkdtempSync(join(tmpdir(), "fdai-"));
    writeFileSync(join(dir, "a.yaml"), manifest("fdai-dup"));
    writeFileSync(join(dir, "b.yaml"), manifest("fdai-dup"));
    expect(() => loadCatalogue(now, dir)).toThrow(/duplicate.*fdai-dup/i);
  });
  it("rejects a caseStudy with no matching MDX file", () => {
    const dir = mkdtempSync(join(tmpdir(), "fdai-"));
    writeFileSync(join(dir, "a.yaml"), manifest("fdai-a", "caseStudy: fdai-missing\n"));
    expect(() => loadCatalogue(now, dir)).toThrow(/fdai-missing.*case-studies/);
  });
});

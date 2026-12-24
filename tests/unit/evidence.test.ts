import { describe, expect, it } from "vitest";
import { assessEvidence } from "../../src/lib/evidence";
import type { Manifest } from "../../src/lib/manifest";

const base = (): Manifest => ({
  name: "fdai-synthetic-demo",
  status: "in-progress",
  synthetic: true,
  summary: "s",
  capabilities: [],
  repositoryUrl: "https://example.com/r",
  demoUrl: null,
  architecture: { contextDiagram: "d" },
  evidence: {
    testStatus: "passed",
    revision: "synthetic-0001",
    checkedOn: "2026-12-20",
    commands: ["pnpm test --run"],
    evidenceUrls: ["https://example.com/e"],
    limitations: ["l"],
  },
});
const now = new Date("2026-12-25T00:00:00Z");

describe("assessEvidence", () => {
  it("is complete only when every evidence field is present and fresh", () => {
    expect(assessEvidence(base(), now)).toEqual({ state: "complete", reasons: [] });
  });
  it("is planned for a planned project, never complete", () => {
    expect(assessEvidence({ ...base(), status: "planned" }, now).state).toBe("planned");
  });
  it.each([
    ["revision", (m: Manifest) => (m.evidence.revision = "")],
    ["checkedOn", (m: Manifest) => (m.evidence.checkedOn = undefined)],
    ["commands", (m: Manifest) => (m.evidence.commands = [])],
    ["evidenceUrls", (m: Manifest) => (m.evidence.evidenceUrls = undefined)],
    ["limitations", (m: Manifest) => (m.evidence.limitations = [])],
    ["testStatus", (m: Manifest) => (m.evidence.testStatus = undefined)],
  ])("is incomplete when %s is missing, even for status complete", (_f, mutate) => {
    const m: Manifest = { ...base(), status: "complete" };
    mutate(m);
    const r = assessEvidence(m, now);
    expect(r.state).toBe("incomplete");
    expect(r.reasons.length).toBeGreaterThan(0);
  });
  it.each([
    ["revision", (m: Manifest) => (m.evidence.revision = "   ")],
    ["commands", (m: Manifest) => (m.evidence.commands = [""])],
    ["commands entry", (m: Manifest) => (m.evidence.commands = ["ok", " "])],
    ["evidenceUrls", (m: Manifest) => (m.evidence.evidenceUrls = ["\t"])],
    ["limitations", (m: Manifest) => (m.evidence.limitations = [" "])],
    ["testStatus", (m: Manifest) => (m.evidence.testStatus = "  ")],
  ])("treats blank %s as missing", (_f, mutate) => {
    const m = base();
    mutate(m);
    expect(assessEvidence(m, now).state).toBe("incomplete");
  });
  it("is incomplete when tests did not pass", () => {
    const m = base();
    m.evidence.testStatus = "failed";
    expect(assessEvidence(m, now).state).toBe("incomplete");
  });
  it("is incomplete when evidence is stale (over 180 days)", () => {
    const r = assessEvidence(base(), new Date("2027-07-01T00:00:00Z"));
    expect(r.state).toBe("incomplete");
    expect(r.reasons.join()).toMatch(/stale/);
  });
  it("is complete on the 180 day boundary and incomplete one day later", () => {
    const m = base();
    m.evidence.checkedOn = "2026-01-01";
    expect(assessEvidence(m, new Date("2026-06-30T00:00:00Z")).state).toBe("complete");
    expect(assessEvidence(m, new Date("2026-07-01T00:00:00Z")).state).toBe("incomplete");
  });
  it("is incomplete for a future or malformed date", () => {
    const m = base();
    m.evidence.checkedOn = "2027-01-30";
    expect(assessEvidence(m, now).state).toBe("incomplete");
    m.evidence.checkedOn = "yesterday";
    expect(assessEvidence(m, now).state).toBe("incomplete");
  });
});

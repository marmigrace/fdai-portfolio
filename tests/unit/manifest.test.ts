import { describe, expect, it } from "vitest";
import { MAX_STRING_LENGTH, parseManifest } from "../../src/lib/manifest";

const good = () => ({
  name: "fdai-synthetic-demo",
  status: "in-progress",
  synthetic: true,
  summary: "A synthetic example.",
  capabilities: ["catalogue"],
  repositoryUrl: "https://example.com/synthetic/fdai-synthetic-demo",
  demoUrl: null,
  architecture: { contextDiagram: "docs/none.md" },
  evidence: {
    testStatus: "passed",
    revision: "synthetic-0001",
    checkedOn: "2026-12-20",
    commands: ["pnpm test --run"],
    evidenceUrls: ["https://example.com/evidence/1"],
    limitations: ["Synthetic data only."],
  },
});

describe("parseManifest", () => {
  it("accepts a valid manifest", () => {
    expect(parseManifest(good(), "x.yaml").name).toBe("fdai-synthetic-demo");
  });
  it("rejects null, empty and wrong-typed input", () => {
    for (const bad of [null, undefined, "", [], 7]) {
      expect(() => parseManifest(bad, "x.yaml")).toThrow(/x\.yaml/);
    }
  });
  it("rejects a name that breaks the contract pattern", () => {
    expect(() => parseManifest({ ...good(), name: "Bad Name" }, "x.yaml")).toThrow(/name/);
  });
  it("rejects an unknown status", () => {
    expect(() => parseManifest({ ...good(), status: "shipped" }, "x.yaml")).toThrow(/status/);
  });
  it("rejects a missing contract field", () => {
    const m: Record<string, unknown> = good();
    delete m.evidence;
    expect(() => parseManifest(m, "x.yaml")).toThrow(/evidence/);
  });
  it("rejects a non-https evidence URL", () => {
    const m = good();
    m.evidence.evidenceUrls = ["http://example.com/x"];
    expect(() => parseManifest(m, "x.yaml")).toThrow(/https/);
  });
  it("rejects a manifest not marked synthetic in this slice", () => {
    expect(() => parseManifest({ ...good(), synthetic: false }, "x.yaml")).toThrow(/synthetic/);
  });
  it("rejects private-looking field names", () => {
    const m = { ...good(), tenantId: "x" };
    expect(() => parseManifest(m, "x.yaml")).toThrow(/private/);
    const n = good();
    Object.assign(n.evidence, { apiToken: "x" });
    expect(() => parseManifest(n, "x.yaml")).toThrow(/private/);
  });
  it("rejects private-looking values: email, GUID, token", () => {
    const email = ["someone", "example.org"].join("@");
    const guid = ["12345678", "1234", "1234", "1234", "123456789abc"].join("-");
    const token = "ghp_" + "a".repeat(36);
    for (const v of [email, guid, token]) {
      const m = good();
      m.summary = `see ${v}`;
      expect(() => parseManifest(m, "x.yaml")).toThrow(/private/);
    }
  });
  it.each(["@user@example.com", "a@@b.com", "x @a@b.com", "a@b@c.org"])("rejects email-like %j with extra @", (text) => {
    const m = good();
    m.summary = text;
    expect(() => parseManifest(m, "x.yaml")).toThrow(/private/);
  });
  it("catches an email split across two values", () => {
    const m = good();
    m.capabilities = ["user@", "example.org"];
    expect(() => parseManifest(m, "x.yaml")).toThrow(/private/);
  });
  it("catches a fullwidth @ and dot after NFKC", () => {
    const m = good();
    m.summary = "user\uFF20example\uFF0Eorg";
    expect(() => parseManifest(m, "x.yaml")).toThrow(/private/);
  });
  it("allows @-handles that are not emails", () => {
    const m = good();
    m.summary = "ping @team about v1.2 and a@b";
    expect(parseManifest(m, "x.yaml").summary).toContain("@team");
  });
  it("allows unicode and emoji in text", () => {
    const m = good();
    m.summary = "Café ✓ 日本語 ' OR 1=1 --";
    expect(parseManifest(m, "x.yaml").summary).toContain("Café");
  });
  it("caps every string at MAX_STRING_LENGTH", () => {
    const m = good();
    m.summary = "a".repeat(MAX_STRING_LENGTH + 1);
    expect(() => parseManifest(m, "x.yaml")).toThrow(/too long/);
    m.summary = "a".repeat(MAX_STRING_LENGTH);
    expect(parseManifest(m, "x.yaml").summary).toHaveLength(MAX_STRING_LENGTH);
  });
  it("rejects a 5M-character string quickly (no regex backtracking)", () => {
    for (const filler of ["a", "@", "a@", " a", "a@a"]) {
      const m = good();
      m.summary = filler.repeat(Math.ceil(5_000_000 / filler.length));
      const t = Date.now();
      expect(() => parseManifest(m, "x.yaml")).toThrow(/too long/);
      expect(Date.now() - t).toBeLessThan(1000);
    }
  });
  it("finds an email at the length limit in linear time", () => {
    const m = good();
    m.summary = "a@".repeat(MAX_STRING_LENGTH / 2);
    const t = Date.now();
    parseManifest(m, "x.yaml");
    expect(Date.now() - t).toBeLessThan(1000);
  });
  it.each(["../../../etc/passwd", "a/b?x#y", "FDAI-x", "fdai-", "fdai-a b", ""])(
    "rejects caseStudy %j",
    (cs) => {
      expect(() => parseManifest({ ...good(), caseStudy: cs }, "x.yaml")).toThrow(/caseStudy/);
    },
  );
  it("accepts a well-formed caseStudy", () => {
    expect(parseManifest({ ...good(), caseStudy: "fdai-synthetic-demo" }, "x.yaml").caseStudy).toBe("fdai-synthetic-demo");
  });
});

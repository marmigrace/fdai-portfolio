import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../../src/lib/catalogue";
import { checkMdxLinks, extractLinks } from "../../src/lib/mdx-links";

const dir = join(process.cwd(), "content", "case-studies");
const routes = new Set(["/", ...loadCatalogue(new Date()).flatMap((i) => (i.manifest.caseStudy ? [`/projects/${i.manifest.caseStudy}/`] : []))]);

describe("extractLinks", () => {
  it("finds markdown links, reference definitions, JSX href and autolinks", () => {
    const text = "[a](https://example.com/a) <a href=\"/x/\">b</a> <a href='#y'>c</a> <https://example.com/auto>\n[ref]: javascript:alert(1)";
    expect(extractLinks(text)).toEqual(["https://example.com/a", "/x/", "#y", "https://example.com/auto", "javascript:alert(1)"]);
  });
});

describe("checkMdxLinks", () => {
  it("accepts public https and known internal links", () => {
    expect(checkMdxLinks("[a](https://example.com/a) [b](/) [c](#s)", routes)).toEqual([]);
  });
  it("rejects javascript: alone", () => {
    expect(checkMdxLinks("[x](javascript:alert(1))", routes)).toHaveLength(1);
  });
  it("rejects data: and vbscript: links", () => {
    expect(checkMdxLinks("[x](data:text/html,hi) <a href=\"vbscript:x\">y</a>", routes)).toHaveLength(2);
  });
  it("rejects a broken internal link", () => {
    expect(checkMdxLinks("[x](/projects/nope/)", routes).join()).toMatch(/unresolved/);
  });
  it("rejects http-local and credentialed external links", () => {
    expect(checkMdxLinks("[x](https://localhost/a) [y](https://u:p@example.com/)", routes)).toHaveLength(2);
  });
});

describe("case study MDX files", () => {
  const files = readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  it("has at least one case study", () => expect(files.length).toBeGreaterThan(0));
  it.each(files)("%s has only valid links and no raw script HTML", (file) => {
    const text = readFileSync(join(dir, file), "utf8");
    expect(checkMdxLinks(text, routes)).toEqual([]);
    expect(text).not.toMatch(/<script|dangerouslySetInnerHTML/i);
  });
});

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCatalogue } from "../../src/lib/catalogue";
import { checkMdxLinks, extractLinks } from "../../src/lib/mdx-links";

const dir = join(process.cwd(), "content", "case-studies");
const routes = new Set(["/", ...loadCatalogue(new Date()).flatMap((i) => (i.manifest.caseStudy ? [`/projects/${i.manifest.caseStudy}/`] : []))]);

describe("extractLinks", () => {
  it("finds markdown links, reference definitions and JSX href", () => {
    const text = "[a](https://example.com/a) <a href=\"/x/\">b</a> <a href='#y'>c</a>\n\n[ref]: javascript:alert(1)";
    expect(extractLinks(text).hrefs.sort()).toEqual(["#y", "/x/", "https://example.com/a", "javascript:alert(1)"]);
  });
});

describe("checkMdxLinks", () => {
  it("accepts public https and known internal links", () => {
    expect(checkMdxLinks("[a](https://example.com/a) [b](/) [c](#s)", routes)).toEqual([]);
  });
  it("rejects javascript: alone", () => {
    const problems = checkMdxLinks("[x](javascript:alert(1))", routes);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/unsafe/);
  });
  it("rejects data: and vbscript: links", () => {
    expect(checkMdxLinks("[x](data:text/html,hi) <a href=\"vbscript:x\">y</a>", routes)).toHaveLength(2);
  });
  it("rejects a broken internal link", () => {
    expect(checkMdxLinks("[x](/projects/nope/)", routes).join()).toMatch(/unresolved/);
  });
  it("rejects a JSX expression href", () => {
    expect(checkMdxLinks("<a href={'javascript:alert(1)'}>x</a>", routes).join()).toMatch(/non-literal/);
  });
  it("rejects spread attributes on anchors", () => {
    expect(checkMdxLinks("<a {...props}>x</a>", routes).join()).toMatch(/spread/);
  });
  it("rejects a reference link whose definition is javascript:", () => {
    expect(checkMdxLinks("[x][ref]\n\n[ref]: javascript:alert(1)", routes)).toHaveLength(1);
  });
  it("rejects an unsafe image URL", () => {
    expect(checkMdxLinks("![x](javascript:alert(1))", routes)).toHaveLength(1);
  });
  it("accepts a literal https JSX anchor and a defined reference link", () => {
    expect(checkMdxLinks('<a href="https://example.com/a">x</a>\n\n[y][r]\n\n[r]: https://example.com/b', routes)).toEqual([]);
  });
  it("reports unparseable MDX as a problem instead of passing", () => {
    expect(checkMdxLinks("<a href=", routes).join()).toMatch(/cannot parse/);
  });
  it.each([
    ["expression in text", "{<a href=\"javascript:x\">}", /expression/],
    ["expression block", "{alert(1)}", /expression/],
    ["esm", "export const X = () => 1\n", /esm|import|export/i],
    ["form action", '<form action="javascript:x">y</form>', /element|unsafe/],
    ["object data", '<object data="javascript:x">y</object>', /element|unsafe/],
    ["iframe src", '<iframe src="https://example.org"></iframe>', /element/],
    ["on* handler", "<a href=\"https://example.com/\" onClick={() => 1}>x</a>", /non-literal/],
    ["on* literal", '<a href="https://example.com/" onclick="x()">x</a>', /attribute/],
    ["spread on anchor", "<a {...p}>x</a>", /spread/],
    ["spread on img", "<img {...p} />", /spread/],
    ["uppercase href", '<a HREF="javascript:x">x</a>', /unsafe/],
    ["uppercase onclick", '<a href="https://example.com/" ONCLICK="x()">x</a>', /attribute/],
    ["srcDoc", '<a href="https://example.com/" srcDoc="x">x</a>', /attribute/],
    ["srcSet", '<img src="https://example.com/a.png" srcSet="javascript:x 1x" alt="" />', /unsafe/],
    ["xlink:href", '<a xlink:href="javascript:x">x</a>', /attribute/],
    ["external src on non-img", '<video src="https://example.com/v.mp4"></video>', /element/],
  ])("fails closed: %s", (_n, mdx, re) => {
    expect(checkMdxLinks(mdx, routes).join("; ")).toMatch(re);
  });
  it.each([
    ["comment-wrapped call", "{/* a */ alert(1) /* b */}", /expression/],
    ["text comment-wrapped call", "x {/* a */ alert(1) /* b */} y", /expression/],
    ["dangerouslySetInnerHTML", "<a href=\"/\" dangerouslySetInnerHTML={{__html: 'x'}}>x</a>", /non-literal/],
    ["className expression", '<a href="/" className={x}>x</a>', /attribute|non-literal/],
    ["className literal not in allowlist", '<a href="/" className="x">x</a>', /attribute/],
    ["img onload name", '<img src="https://example.com/i.png" alt="" style="x" />', /attribute/],
    ["title expression", '<a href="/" title={x}>x</a>', /non-literal/],
    ["alt expression", '<img src="https://example.com/i.png" alt={x} />', /non-literal/],
    ["img attribute on a", '<a href="/" src="https://example.com/i.png">x</a>', /attribute/],
  ])("fails closed on attributes: %s", (_n, mdx, re) => {
    expect(checkMdxLinks(mdx, routes).join("; ")).toMatch(re);
  });
  it("handles long comment-like input quickly", () => {
    for (const text of ["{" + "/* x */".repeat(50_000) + "}", "{" + "/* x */".repeat(50_000) + "/*", "{/*" + "*/ /*".repeat(50_000)]) {
      const t = Date.now();
      checkMdxLinks(text, routes);
      expect(Date.now() - t).toBeLessThan(3000);
    }
  });
  it("allows allowlisted attributes, boolean attributes and a comment-only expression", () => {
    const mdx = '<a href="/" title="t">x</a> {/* comment */} <img src="https://example.com/i.png" alt="a" title="t" width="10" height="10" />';
    expect(checkMdxLinks(mdx, routes)).toEqual([]);
  });
  it("allows empty and comment-only expressions", () => {
    expect(checkMdxLinks("a {/* note */} b\n\n{}", routes)).toEqual([]);
  });
  it("passes ordinary MDX: heading, link, image, a and img elements", () => {
    const mdx = '# Title\n\n[ok](https://example.com/a) ![alt](https://example.com/i.png)\n\n<a href="/">home</a> <img src="https://example.com/i.png" alt="x" />';
    expect(checkMdxLinks(mdx, routes)).toEqual([]);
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

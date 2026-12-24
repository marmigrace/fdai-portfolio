import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateExternalUrl } from "../../src/lib/links";

const dir = join(process.cwd(), "content", "case-studies");

describe("case study MDX links", () => {
  const files = readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  it("has at least one case study", () => expect(files.length).toBeGreaterThan(0));
  it.each(files)("%s has only valid external links and no raw HTML scripts", (file) => {
    const text = readFileSync(join(dir, file), "utf8");
    for (const url of text.match(/https?:\/\/[^\s)>"']+/g) ?? []) {
      expect(validateExternalUrl(url), url).toBeNull();
    }
    expect(text).not.toMatch(/<script|dangerouslySetInnerHTML/i);
  });
});

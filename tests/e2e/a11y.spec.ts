import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of ["/", "/projects/fdai-synthetic-demo/"]) {
    test(`axe finds no WCAG 2.2 AA or best-practice violations on ${path} in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}

test("the same axe configuration fails a heading-order break", async ({ page }) => {
  await page.setContent('<!doctype html><html lang="en"><title>t</title><main><h1>One</h1><h4>Skipped levels</h4></main></html>');
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => v.id)).toContain("heading-order");
});

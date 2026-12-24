import { expect, test } from "@playwright/test";

test("catalogue lists projects with honest, labelled status", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Project catalogue" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("Synthetic");
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("article").filter({ hasText: "fdai-synthetic-planned" })).toContainText("Planned");
  await expect(page.getByRole("article").filter({ hasText: "fdai-synthetic-planned" })).not.toContainText("Evidence complete");
});

test("case study shows state, revision, commands, evidence URLs and limitations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "fdai-synthetic-demo" }).click();
  await expect(page).toHaveURL(/\/projects\/fdai-synthetic-demo\/$/);
  await expect(page.getByRole("note")).toContainText("Synthetic example");
  await expect(page.getByText("synthetic-0001")).toBeVisible();
  await expect(page.getByText("pnpm test --run").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
  await expect(page.getByText("Cached snapshot from 2026-12-20")).toBeVisible();
  const links = page.locator("main a[href^='http']");
  expect(await links.count()).toBeGreaterThan(0);
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute("href", /^https:\/\//);
    await expect(a).toHaveAttribute("rel", /noopener/);
  }
});

test("keyboard: skip link first, then links reachable and focus visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "fdai-synthetic-demo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "fdai-synthetic-demo" })).toBeVisible();
});

test("responsive: no horizontal scroll on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/projects/fdai-synthetic-demo/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow, path).toBe(false);
  }
});

test("unknown project is a 404, not a fabricated page", async ({ page }) => {
  const res = await page.goto("/projects/fdai-does-not-exist/");
  expect(res?.status()).toBe(404);
});

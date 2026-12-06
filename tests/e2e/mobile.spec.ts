import { expect, test } from "@playwright/test";

test.describe("mobile", () => {
  test("menu opens and category navigation expands", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    const nav = page.getByRole("navigation", { name: "Mobile" });
    await expect(nav).toBeVisible();
    await nav.getByRole("button", { name: "Categories" }).click();
    await nav.getByRole("link", { name: /Security/ }).click();
    await expect(page).toHaveURL(/\/category\/security$/);
  });

  test("filters toggle on small screens", async ({ page }) => {
    await page.goto("/category/frontend");
    await page.getByRole("button", { name: /Filters/ }).click();
    await page.locator("#mobile-filters").getByRole("checkbox", { name: "Framework or library", exact: true }).check();
    await expect(page).toHaveURL(/kind=code/);
    const cards = page.getByTestId("tool-card");
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test("search button opens the command palette", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByTestId("command-palette")).toBeVisible();
    await page.getByTestId("palette-input").fill("supabase");
    await expect(page.getByTestId("palette-option").first()).toContainText("Supabase");
  });

  test("no horizontal overflow on key pages", async ({ page }) => {
    for (const path of ["/", "/explore", "/tools/clerk", "/stack-builder?type=saas", "/open-source", "/compare?tools=supabase,firebase", "/intelligence"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });
});

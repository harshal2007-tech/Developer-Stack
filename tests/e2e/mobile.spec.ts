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

  test("header theme toggle switches between dark and light", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("banner").getByTestId("theme-toggle");
    await expect(toggle).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("no horizontal overflow on key pages", async ({ page }) => {
    for (const path of ["/", "/explore", "/tools/clerk", "/stack-builder?type=saas", "/open-source", "/compare?tools=supabase,firebase", "/intelligence"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });
});

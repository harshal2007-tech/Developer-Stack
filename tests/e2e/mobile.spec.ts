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

  test("the site is light-only and has no theme or account controls", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
    await expect(page.locator("header").getByRole("link", { name: "Bookmarks" })).toBeVisible();
  });

  test("no horizontal overflow on key pages", async ({ page }) => {
    for (const path of [
      "/",
      "/explore",
      "/bookmarks",
      "/tools/clerk",
      "/tools/lm-studio",
      "/category/ai-cli",
      "/category/learning",
      "/stack-builder?type=saas",
      "/open-source",
      "/compare?tools=supabase,firebase",
      "/intelligence",
      "/learn",
      "/terms",
      "/privacy",
      "/cookies",
      "/contact",
    ]) {
      await page.goto(path);
      // Web fonts can land after load and shift intrinsic widths by a pixel or two.
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });

  test("no horizontal overflow at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    for (const path of ["/", "/explore", "/bookmarks", "/tools/lm-studio", "/category/ai-cli", "/stack-builder?type=saas", "/open-source", "/privacy", "/cookies"]) {
      await page.goto(path);
      // Web fonts can land after load and shift intrinsic widths by a pixel or two.
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });

  test("legal contents navigation stays compact until opened", async ({ page }) => {
    await page.goto("/privacy");
    const contents = page.locator("main details");
    await expect(contents.getByText("On this page")).toBeVisible();
    await expect(contents.locator("ol a")).toHaveCount(await page.locator("main section[id]").count());
    await expect(contents.locator("ol")).toBeHidden();
    await contents.locator("summary").click();
    await expect(contents.locator("ol")).toBeVisible();
    await contents.getByRole("link", { name: /Cookies and local storage/ }).click();
    await expect(page).toHaveURL(/#cookies$/);
    await expect(page.locator("#cookies")).toBeInViewport();
  });
});

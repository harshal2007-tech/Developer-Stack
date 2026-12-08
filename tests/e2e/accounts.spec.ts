import { expect, test } from "@playwright/test";

test.describe("account-free site and static content workflow", () => {
  test("removed account and admin-editor pages are gone", async ({ request }) => {
    for (const path of ["/signin", "/signup", "/history", "/profile", "/settings", "/collections", "/admin/tools/new"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(404);
    }
  });

  test("tool pages carry bookmarks but no account or theme controls", async ({ page }) => {
    await page.goto("/tools/neon");
    await expect(page.getByRole("heading", { level: 1, name: "Neon" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Bookmark Neon" })).toBeVisible();
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Bookmarks" })).toHaveCount(0);
  });

  test("admin explains the repository-based content workflow", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Content is versioned in the repository" })).toBeVisible();
    await expect(page.getByText("without a backend or a database")).toBeVisible();
  });
});

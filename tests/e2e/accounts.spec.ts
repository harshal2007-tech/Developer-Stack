import { expect, test } from "@playwright/test";
import { ADMIN_PASSWORD, signInAsAdmin } from "./helpers";

test.describe("account-free site and admin", () => {
  test("removed account pages return 404", async ({ request }) => {
    for (const path of ["/signin", "/signup", "/history", "/profile", "/settings", "/collections"]) {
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

  test("admin shows an inline sign-in and rejects wrong credentials", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
    await page.getByLabel("Username").fill("nobody-here-123");
    await page.getByLabel("Password").fill("not-the-password-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Incorrect username or password.")).toBeVisible();
  });

  test("admin can create, edit, publish and delete a tool", async ({ page }) => {
    test.skip(!ADMIN_PASSWORD, "Set E2E_ADMIN_PASSWORD (and add the user to ADMIN_USERNAMES) to run the admin flow");
    await signInAsAdmin(page);

    const slug = `e2e-tool-${Date.now().toString(36)}`;
    await page.getByRole("link", { name: "Add tool" }).click();
    await page.locator("#name").fill("E2E Test Tool");
    await page.locator("#slug").fill(slug);
    await page.locator("#tagline").fill("A temporary tool created by the test suite.");
    await page.locator("#description").fill("This record exists only to verify the admin workflow end to end and is deleted afterwards.");
    await page.locator("#bestFor").fill("Automated testing");
    await page.locator("#officialUrl").fill("https://example.com");
    await page.getByRole("checkbox", { name: "Testing & QA" }).check();

    // Server-side validation rejects non-https links.
    await page.locator("#docsUrl").fill("http://insecure.example.com");
    await page.getByRole("button", { name: "Save tool" }).click();
    await expect(page.getByText(/must start with https:\/\//)).toBeVisible();
    await page.locator("#docsUrl").fill("");

    await page.locator("#status").selectOption("published");
    await page.getByRole("button", { name: "Save tool" }).click();
    // Wait for the editor to move from /admin/tools/new to the saved tool's id.
    await page.waitForURL((url) => /\/admin\/tools\/[a-z0-9]+$/.test(url.pathname) && !url.pathname.endsWith("/new"));

    // Published tool appears publicly.
    await page.goto(`/tools/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: "E2E Test Tool" })).toBeVisible();

    // Delete it from the dashboard.
    await page.goto("/admin");
    await page.getByLabel("Search catalog").fill(slug);
    await expect(page.getByRole("row")).toHaveCount(2); // header + the test tool
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Delete E2E Test Tool" }).click();
    await expect(page.getByText("No tools match.")).toBeVisible();
  });
});

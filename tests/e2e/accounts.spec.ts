import { expect, test } from "@playwright/test";
import { ADMIN_PASSWORD, signInAsAdmin, signUp, uniqueUser } from "./helpers";

test.describe("accounts, bookmarks and admin", () => {
  test("protected pages redirect signed-out visitors to sign in", async ({ page }) => {
    for (const path of ["/bookmarks", "/history", "/profile", "/settings", "/admin"]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`/signin\\?next=${encodeURIComponent(path).replace(/\//g, "%2F")}`));
    }
  });

  test("bookmarking while signed out asks the user to sign in", async ({ page }) => {
    await page.goto("/tools/neon");
    await page.getByRole("button", { name: "Bookmark Neon" }).first().click();
    await expect(page).toHaveURL(/\/signin\?next=%2Ftools%2Fneon/);
  });

  test("sign-in rejects wrong credentials without revealing which part is wrong", async ({ page }) => {
    await page.goto("/signin");
    await page.getByLabel("Username").fill("nobody-here-123");
    await page.getByLabel("Password").fill("not-the-password-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Incorrect username or password.")).toBeVisible();
  });

  test("full user journey: sign up, bookmark, history, profile and settings", async ({ page }) => {
    // Several full reloads, Convex auth refreshes and websocket writes add up on
    // slower connections; keep the budget realistic without weakening assertions.
    test.setTimeout(120_000);
    const user = uniqueUser();
    await signUp(page, user.username, user.password);
    await expect(page.getByText("Account created")).toBeVisible();

    // Bookmark from a detail page and from a card (after the session has loaded).
    await page.goto("/tools/playwright");
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    const savePlaywright = page.getByRole("button", { name: "Bookmark Playwright" }).first();
    await expect(savePlaywright).toBeEnabled();
    await savePlaywright.click();
    await expect(page.getByRole("button", { name: "Remove Playwright from bookmarks" }).first()).toBeVisible();
    // In-app navigation keeps the Convex socket open so the write is delivered.
    await page.getByRole("button", { name: "Categories" }).click();
    await page.getByRole("link", { name: /^Database/ }).first().click();
    await expect(page).toHaveURL(/\/category\/database$/);
    const saveNeon = page.getByRole("button", { name: "Bookmark Neon", exact: true });
    await expect(saveNeon).toBeEnabled();
    await saveNeon.click();
    await expect(page.getByRole("button", { name: "Remove Neon from bookmarks" })).toBeVisible();

    // Navigate in-app (a full reload could drop the in-flight mutation's socket).
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Bookmarks" }).click();
    await expect(page).toHaveURL(/\/bookmarks$/);
    await expect(page.getByTestId("bookmark-count")).toHaveText("2 saved tools");
    await expect(page.getByRole("heading", { name: "Playwright" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Neon" })).toBeVisible();

    // Un-bookmark.
    await page.getByRole("button", { name: "Remove Neon from bookmarks" }).click();
    await expect(page.getByTestId("bookmark-count")).toHaveText("1 saved tool");

    // Recently viewed records the detail page visit.
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "Playwright" })).toBeVisible();

    // Profile edit persists.
    await page.goto("/profile");
    await page.getByLabel("Display name").fill("E2E Builder");
    await page.getByLabel("Bio").fill("Testing the stack");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("profile-name")).toHaveText("E2E Builder");

    // Theme preference applies to the document.
    await page.goto("/settings");
    await page.getByTestId("theme-light").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByTestId("theme-dark").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Turning history off clears it.
    await page.getByRole("switch", { name: /Keep a history/ }).click();
    await expect(page.getByText("History off and cleared")).toBeVisible();
    await page.goto("/history");
    await expect(page.getByText("History is turned off.")).toBeVisible();

    // Non-admins are denied in the UI, and the server rejects admin calls.
    await page.goto("/admin");
    await expect(page.getByTestId("admin-denied")).toBeVisible();

    // The header is account-free; sign out from Settings.
    await page.goto("/settings");
    await page.getByTestId("sign-out").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
  });

  test("admin can create, edit, publish and delete a tool", async ({ page }) => {
    test.skip(!ADMIN_PASSWORD, "Set E2E_ADMIN_PASSWORD (and add the user to ADMIN_USERNAMES) to run the admin flow");
    await signInAsAdmin(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Catalog dashboard" })).toBeVisible();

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

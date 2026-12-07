import { expect, type Page } from "@playwright/test";

export const ADMIN_USERNAME = process.env.E2E_ADMIN_USERNAME ?? "e2e-admin";
// No default: the admin test is skipped unless a password is provided, so no
// privileged credential lives in the repository.
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";

/**
 * Signs in through the inline form on /admin. The account must already exist
 * and its username must be listed in ADMIN_USERNAMES.
 */
export async function signInAsAdmin(page: Page) {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
  await page.getByLabel("Username").fill(ADMIN_USERNAME);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Catalog dashboard" })).toBeVisible();
}

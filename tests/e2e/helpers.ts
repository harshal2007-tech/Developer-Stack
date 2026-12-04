import { expect, type Page } from "@playwright/test";

export const ADMIN_USERNAME = process.env.E2E_ADMIN_USERNAME ?? "e2e-admin";
// No default: the admin test is skipped unless a password is provided, so no
// privileged credential lives in the repository.
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";

export function uniqueUser() {
  return {
    username: `e2e-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`,
    password: "Correct-Horse-Battery-42",
  };
}

export async function signUp(page: Page, username: string, password: string) {
  await page.goto("/signup");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/profile/);
}

export async function signIn(page: Page, username: string, password: string) {
  await page.goto("/signin");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/profile/);
}

/** Signs in as the e2e admin, creating the account on first run. */
export async function signInAsAdmin(page: Page) {
  await page.goto("/signup");
  await page.getByLabel("Username").fill(ADMIN_USERNAME);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  const taken = page.getByText("That username is already taken.");
  const result = await Promise.race([
    page.waitForURL(/\/profile/).then(() => "created" as const),
    taken.waitFor().then(() => "taken" as const),
  ]);
  if (result === "taken") await signIn(page, ADMIN_USERNAME, ADMIN_PASSWORD);
  await expect(page.getByTestId("profile-name")).toBeVisible();
}

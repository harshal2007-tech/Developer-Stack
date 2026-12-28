import { expect, test } from "@playwright/test";

const LEGAL_PAGES = [
  {
    path: "/terms",
    heading: "Terms of Service",
    minSections: 12,
    mustMention: [/Acceptance/i, /Acceptable use/i, /Intellectual property/i, /Limitation of liability/i, /Governing law/i],
  },
  {
    path: "/privacy",
    heading: "Privacy Policy",
    minSections: 12,
    mustMention: [/Cloudflare/i, /localStorage/i, /Digital Personal Data Protection Act/i, /GDPR/i, /Children/i],
  },
  {
    path: "/cookies",
    heading: "Cookie Policy",
    minSections: 8,
    mustMention: [/localStorage/i, /Analytics cookies/i, /withdraw/i],
  },
  {
    path: "/contact",
    heading: "Contact Developer Stack",
    minSections: 4,
    mustMention: [/GitHub/i, /security/i, /privacy/i],
  },
];

test.describe("legal, privacy and contact pages", () => {
  for (const pageInfo of LEGAL_PAGES) {
    test(`${pageInfo.path} renders, is indexable and survives a refresh`, async ({ page, request }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));

      const res = await request.get(pageInfo.path);
      expect(res.status()).toBe(200);

      await page.goto(pageInfo.path);
      await expect(page.getByRole("heading", { level: 1, name: pageInfo.heading })).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.locator("main h2").count()).toBeGreaterThanOrEqual(pageInfo.minSections);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toMatch(new RegExp(`${pageInfo.path}/?$`));
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description?.length ?? 0).toBeGreaterThan(50);
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      expect(robots ?? "index, follow").toContain("index");
      await expect(page.locator('footer nav[aria-label="Legal and company"]')).toBeVisible();
      expect(pageErrors).toEqual([]);

      await page.reload();
      await expect(page.getByRole("heading", { level: 1, name: pageInfo.heading })).toBeVisible();
    });

    test(`${pageInfo.path} has the required disclosures`, async ({ page }) => {
      await page.goto(pageInfo.path);
      const mainText = await page.locator("main").innerText();
      for (const pattern of pageInfo.mustMention) expect(mainText).toMatch(pattern);
    });
  }

  test("footer links to About, Terms, Privacy, Cookies and Contact", async ({ page }) => {
    await page.goto("/");
    const nav = page.locator('footer nav[aria-label="Legal and company"]');
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    await expect(nav.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    await expect(nav.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    await expect(nav.getByRole("link", { name: "Cookies" })).toHaveAttribute("href", "/cookies");
    await expect(nav.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
    await nav.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeVisible();
  });

  test("legal pages are listed in the sitemap and allowed in robots.txt", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/terms", "/privacy", "/cookies", "/contact"]) {
      expect(sitemap).toContain(`${path}<`);
    }
    const robots = await (await request.get("/robots.txt")).text();
    for (const path of ["/terms", "/privacy", "/cookies", "/contact"]) {
      expect(robots).not.toContain(`Disallow: ${path}`);
    }
  });

  test("contact page points only to verified GitHub destinations", async ({ page }) => {
    await page.goto("/contact");
    const main = page.locator("main");
    const external = main.locator('a[href^="https://"]');
    expect(await external.count()).toBeGreaterThan(0);
    for (const href of await external.evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""))) {
      expect(href.startsWith("https://github.com/harshal2007-tech/Developer-Stack")).toBe(true);
      expect(href).not.toContain("mailto:");
    }
    for (const rel of await external.evaluateAll((els) => els.map((el) => el.getAttribute("rel") ?? ""))) {
      expect(rel).toContain("noopener");
    }
  });
});

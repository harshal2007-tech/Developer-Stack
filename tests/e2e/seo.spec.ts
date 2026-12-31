import { expect, test } from "@playwright/test";

const routes = [
  { path: "/category/backend", lastCrumb: "Backend" },
  { path: "/tools/supabase", lastCrumb: "Supabase" },
  { path: "/workflows/saas", lastCrumb: "Build a SaaS application" },
  { path: "/migrate/jest-to-vitest", lastCrumb: "Jest to Vitest" },
];

test.describe("technical SEO", () => {
  for (const route of routes) {
    test(`${route.path} exposes a self-canonical URL and breadcrumb schema`, async ({ page }) => {
      await page.goto(route.path);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toMatch(new RegExp(`${route.path}/?$`));

      const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
        scripts.map((script) => JSON.parse(script.textContent ?? "null")),
      );
      const breadcrumb = schemas
        .flatMap((schema) => (Array.isArray(schema) ? schema : [schema]))
        .find((schema) => schema?.["@type"] === "BreadcrumbList");
      const items = breadcrumb?.itemListElement ?? [];
      const lastItem = items[items.length - 1];

      expect(lastItem).toMatchObject({
        "@type": "ListItem",
        name: route.lastCrumb,
      });
      expect(lastItem.item).toBe(canonical);
    });
  }

  test("explorer query variants keep the clean canonical URL", async ({ page }) => {
    await page.goto("/explore?q=postgres");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/explore$/);
  });
});

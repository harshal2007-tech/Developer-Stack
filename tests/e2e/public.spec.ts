import { expect, test, type Page } from "@playwright/test";

/** The result summary is immune to the explorer's 24-card page cap. */
async function resultTotal(page: Page) {
  const text = await page.getByTestId("result-count").innerText();
  return Number(text.match(/\d+/)?.[0] ?? "0");
}

test.describe("public discovery", () => {
  test("homepage shows hero, categories and tool sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Use smarter Build better");
    await expect(page.getByText("Every tool is checked against official pricing")).toBeVisible();
    await expect(page.getByPlaceholder("Search developer tools, AI agents, platforms...")).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore the index/i }).first()).toHaveAttribute("href", "/explore");
    await expect(page.getByRole("link", { name: /Build my tech stack/i }).first()).toHaveAttribute("href", "/stack-builder");
    const categoryGrid = page.locator('section[aria-label="Browse by category"]');
    for (const name of ["Frontend", "Backend", "Security", "AI Agents", "Maintenance & Updates"]) {
      await expect(categoryGrid.getByText(name, { exact: true }).first()).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Popular tools" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Build my stack" })).toBeVisible();
  });

  test("hero search goes to explore with the query", async ({ page }) => {
    await page.goto("/");
    await page.locator("#hero-search").fill("postgres");
    await page.locator("#hero-search").press("Enter");
    await page.waitForURL(/\/explore\?q=postgres/);
    await expect(page.getByRole("heading", { name: "PostgreSQL" })).toBeVisible();
  });

  test("every category page lists at least 10 tools", async ({ page }) => {
    const slugs = [
      "frontend", "backend", "ui-ux-design", "testing-qa", "security", "deployment", "database",
      "authentication", "api-integration", "ai-agents", "ai-chatbots", "monitoring", "maintenance",
    ];
    for (const slug of slugs) {
      await page.goto(`/category/${slug}`);
      // The explorer is a client boundary; wait for its result summary before
      // counting cards, otherwise only the server-rendered highlight rail is up.
      await expect(page.getByTestId("result-count")).toBeVisible();
      const count = await page.getByTestId("tool-card").count();
      expect(count, `${slug} tool count`).toBeGreaterThanOrEqual(10);
    }
  });

  test("category search and filters narrow results", async ({ page }) => {
    await page.goto("/category/backend");
    await expect(page.getByTestId("result-count")).toBeVisible();
    const total = await resultTotal(page);
    await page.getByTestId("tool-search").fill("postgres");
    await expect(page.getByTestId("result-count")).toContainText("matching");
    const searched = await page.getByTestId("tool-card").count();
    expect(searched).toBeGreaterThan(0);
    expect(await resultTotal(page)).toBeLessThan(total);
    await expect(page.getByRole("heading", { name: "Supabase" })).toBeVisible();
    await expect(page).toHaveURL(/q=postgres/);

    await page.getByTestId("tool-search").fill("");
    await page.getByRole("checkbox", { name: "Self-hosted" }).check();
    await expect(page).toHaveURL(/host=self/);
    await expect.poll(() => resultTotal(page)).toBeLessThan(total);
    await expect(page.getByRole("heading", { name: "Firebase" })).toHaveCount(0);
  });

  test("free, paid and open source segments split the catalog", async ({ page }) => {
    await page.goto("/category/database");
    await expect(page.getByTestId("result-count")).toBeVisible();
    const total = await resultTotal(page);
    await page.getByTestId("segment-free").click();
    await expect(page).toHaveURL(/view=free/);
    await expect(page.getByTestId("segment-free")).toHaveAttribute("aria-pressed", "true");
    // Free = usable free offering (free forever, free tier or freemium).
    const results = page.getByTestId("tool-results");
    await expect(results.getByTestId("pricing-chip").filter({ hasText: /^(Paid|Free trial|Usage-based)$/ })).toHaveCount(0);
    await page.getByTestId("segment-paid").click();
    await expect(page).toHaveURL(/view=paid/);
    await expect(results.getByTestId("pricing-chip").filter({ hasText: "Free forever" })).toHaveCount(0);
    // Open source combines with pricing: paid + open source = open-core tools.
    await page.getByTestId("segment-oss").click();
    await expect(page).toHaveURL(/oss=1/);
    await expect(page.getByTestId("license-chip").filter({ hasText: "Commercial license" })).toHaveCount(0);
    await expect.poll(() => resultTotal(page)).toBeLessThan(total);
  });

  test("legacy filter URLs still work", async ({ page }) => {
    await page.goto("/explore?filters=open-source");
    await expect(page.getByTestId("segment-oss")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("license-chip").filter({ hasText: "Commercial license" })).toHaveCount(0);
  });

  test("explore shows an empty state and can reset", async ({ page }) => {
    await page.goto("/explore?q=zzzz-not-a-real-tool");
    await expect(page.getByText("No tools match")).toBeVisible();
    await page.getByRole("button", { name: "Reset search" }).click();
    await expect.poll(() => page.getByTestId("tool-card").count()).toBeGreaterThan(10);
  });

  test("explore sorting A–Z orders cards alphabetically", async ({ page }) => {
    await page.goto("/explore?sort=az");
    // URL filters are applied after hydration (the full index is prerendered),
    // so wait for the explorer to reflect the deep link before sampling cards.
    await expect(page.getByLabel("Sort tools")).toHaveValue("az");
    await expect
      .poll(async () => {
        const current = await page.getByTestId("tool-card").locator("h3").allTextContents();
        if (current.length === 0) return false;
        return current.slice(0, 10).join("|") === [...current].sort((a, b) => a.localeCompare(b)).slice(0, 10).join("|");
      })
      .toBe(true);
    const names = await page.getByTestId("tool-card").locator("h3").allTextContents();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names.slice(0, 10)).toEqual(sorted.slice(0, 10));
  });

  test("tool detail page has safe official links and content", async ({ page }) => {
    await page.goto("/tools/supabase");
    await expect(page.getByRole("heading", { level: 1, name: "Supabase" })).toBeVisible();
    const visit = page.getByTestId("visit-official");
    await expect(visit).toHaveAttribute("href", "https://supabase.com/");
    await expect(visit).toHaveAttribute("target", "_blank");
    await expect(visit).toHaveAttribute("rel", /noopener/);
    await expect(page.getByRole("heading", { name: "Main features" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Advantages" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Alternatives to Supabase" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Documentation/ })).toHaveAttribute("href", /supabase\.com\/docs/);
    // Pricing and license are shown separately, with sources.
    await expect(page.getByTestId("trust-panel")).toContainText("Verification status");
    await expect(page.getByTestId("trust-panel").getByTestId("trust-badge")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Repository & health" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Getting started with Supabase" })).toBeVisible();
  });

  test("tool card buttons open the official site and detail page", async ({ page, context }) => {
    await page.goto("/category/deployment");
    const results = page.getByTestId("tool-results");
    await expect(results.getByRole("heading", { name: "Vercel" })).toBeVisible();
    const card = results
      .getByTestId("tool-card")
      .filter({ has: page.getByRole("heading", { name: "Vercel" }) })
      .first();
    const [popup] = await Promise.all([context.waitForEvent("page"), card.getByRole("link", { name: /Visit/ }).click()]);
    await expect.poll(() => popup.url()).toContain("vercel.com");
    await popup.close();
    await card.getByRole("link", { name: "Learn more" }).click();
    await expect(page).toHaveURL(/\/tools\/vercel$/);
  });

  test("tool cards expose a share action", async ({ page }) => {
    await page.goto("/explore");
    const card = page.getByTestId("tool-card").first();
    const share = card.getByTestId("share-button");
    await expect(share).toBeVisible();
    await expect(share).toHaveAttribute("aria-label", /^Share /);
    await expect(card.getByTestId("bookmark-button")).toBeVisible();
    const insideCard = await share.evaluate((el) => {
      const cardEl = el.closest('[data-testid="tool-card"]');
      return Boolean(cardEl) && el.getBoundingClientRect().right <= cardEl!.getBoundingClientRect().right;
    });
    expect(insideCard).toBe(true);

    await page.goto("/tools/supabase");
    await expect(page.getByRole("button", { name: "Share Supabase" })).toBeVisible();
  });

  test("bookmarks persist in the browser and appear on the bookmarks page", async ({ page }) => {
    await page.goto("/tools/supabase");
    await page.getByRole("button", { name: "Bookmark Supabase" }).click();
    await expect(page.getByRole("button", { name: "Remove Supabase from bookmarks" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("header").getByRole("link", { name: "Bookmarks, 1 saved" })).toBeVisible();

    await page.goto("/bookmarks");
    await expect(page.getByTestId("bookmark-count")).toContainText("1 saved tool");
    const card = page.getByTestId("tool-card");
    await expect(card).toHaveCount(1);
    await expect(card.getByRole("heading", { name: "Supabase" })).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("bookmark-count")).toContainText("1 saved tool");

    await card.getByTestId("bookmark-button").click();
    await expect(page.getByText("No bookmarks yet")).toBeVisible();
    await expect(page.locator("header").getByRole("link", { name: "Bookmarks", exact: true })).toBeVisible();
  });

  test("animated spectrum rule is limited to dashboard, build and category pages", async ({ page }) => {
    for (const path of ["/", "/stack-builder", "/category/frontend"]) {
      await page.goto(path);
      await expect(page.locator("header .spectrum-line"), path).toHaveCount(1);
    }
    for (const path of ["/explore", "/tools/supabase", "/about"]) {
      await page.goto(path);
      await expect(page.locator("header .spectrum-line"), path).toHaveCount(0);
    }
  });

  test("unknown tool shows the 404 page", async ({ page }) => {
    await page.goto("/tools/definitely-not-a-tool");
    await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
  });

  test("stack builder recommends a tool for every layer", async ({ page }) => {
    await page.goto("/stack-builder");
    await page.getByTestId("stack-option-saas").click();
    await expect(page).toHaveURL(/type=saas/);
    await expect(page.getByRole("heading", { name: "SaaS application" })).toBeVisible();
    expect(await page.getByTestId("stack-layer").count()).toBeGreaterThanOrEqual(8);
    await expect(page.getByTestId("stack-layer").filter({ hasText: "Payments" })).toContainText("Stripe");
    await expect(page.getByText("Compatibility notes")).toBeVisible();

    await page.getByTestId("stack-option-ai-chatbot").click();
    await expect(page.getByRole("heading", { name: "AI chatbot or assistant" })).toBeVisible();
  });

  test("stack architect adapts layers to requirements", async ({ page }) => {
    await page.goto("/stack-builder?type=saas");
    await expect(page.getByTestId("stack-layer").filter({ hasText: "Authentication" })).toContainText("Clerk");
    await page.getByRole("button", { name: "Prefer open source" }).click();
    await expect(page).toHaveURL(/oss=1/);
    const auth = page.getByTestId("stack-layer").filter({ hasText: "Authentication" });
    await expect(auth).toContainText("Adapted");
    // The layer's chosen tool (the bold link, not an alternative) is no longer Clerk.
    await expect(auth.locator("a.font-display")).not.toHaveText("Clerk");
    // Payments can't be swapped for an open-source processor, and says why.
    await expect(page.getByTestId("stack-layer").filter({ hasText: "Payments" })).toContainText("licensed payment processor");
    await expect(page.getByRole("link", { name: "Generate blueprint" })).toHaveAttribute("href", /\/blueprint\?tools=/);
  });

  test("header categories menu navigates", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Categories" }).click();
    await page.getByRole("link", { name: /Authentication/ }).first().click();
    await expect(page).toHaveURL(/\/category\/authentication$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Authentication");
  });

  test("header keeps the six-item nav and no account controls", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const labels = await nav.locator("a, button").allTextContents();
    expect(labels.map((label) => label.replace(/\s+/g, " ").trim())).toEqual([
      "Dashboard",
      "Explore",
      "Categories",
      "Open Source",
      "Build",
      "About",
    ]);
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);
    await expect(page.getByRole("banner").getByRole("button", { name: "Search", exact: true })).toHaveCount(0);
    await expect(page.getByTestId("user-menu")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  });

  test("open source domains view lists free domain offers", async ({ page }) => {
    await page.goto("/open-source");
    const category = page.getByRole("combobox", { name: "Category" });
    await expect(category.locator('option[value="domains"]')).toHaveCount(1);
    await page.getByTestId("domains-banner").click();
    await expect(page.getByRole("heading", { name: "Free domains, while they last." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Name.com" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "is-a.dev" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "JS.ORG" })).toBeVisible();

    await page.getByRole("button", { name: "1 year free" }).click();
    await expect(page.getByRole("heading", { name: "Namecheap" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "DigitalPlat FreeDomain" })).toHaveCount(0);

    await page.getByRole("button", { name: "Always free" }).click();
    await expect(page.getByRole("heading", { name: "DigitalPlat FreeDomain" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Namecheap" })).toHaveCount(0);

    await page.getByRole("button", { name: "← Back to repositories" }).click();
    await expect(page.getByTestId("oss-count")).toBeVisible();
  });

  test("sitemap and robots are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const xml = await sitemap.text();
    expect(xml).toContain("/tools/supabase");
    expect(xml).toContain("/category/backend");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Sitemap:");
  });

  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const headers = res.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("frame-src 'none'");
    expect(headers["content-security-policy"]).toContain("script-src-attr 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["content-security-policy"]).toContain("upgrade-insecure-requests");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-permitted-cross-domain-policies"]).toBe("none");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
    expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["set-cookie"]).toBeUndefined();
  });

  test("security.txt is published", async ({ request }) => {
    const res = await request.get("/.well-known/security.txt");
    expect(res.ok()).toBeTruthy();
    const text = await res.text();
    expect(text).toContain("Contact: https://github.com/harshal2007-tech/Developer-Stack/security/advisories/new");
    expect(text).toContain("Policy:");
  });
});

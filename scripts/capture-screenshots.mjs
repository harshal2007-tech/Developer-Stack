// Captures the README screenshots from a running app on :3000, or from any
// deployed URL by setting E2E_BASE_URL.
// Usage: npm run dev:web, then npm run screenshots.
import { chromium } from "@playwright/test";

const base = process.env.E2E_BASE_URL ?? "http://localhost:3000";

for (let i = 0; i < 60; i++) {
  try {
    const res = await fetch(base);
    if (res.ok) break;
  } catch {
    // Server is still starting.
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

const browser = await chromium.launch();

async function shoot({ path, file, ready, viewport, mobile = false, beforeShot }) {
  const context = await browser.newContext({
    viewport,
    colorScheme: "light",
    reducedMotion: "reduce",
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  let loaded = false;
  for (let attempt = 1; attempt <= 3 && !loaded; attempt++) {
    try {
      await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
      loaded = true;
    } catch (error) {
      if (attempt === 3) throw error;
      console.warn(`retrying ${path} (attempt ${attempt + 1})`);
    }
  }
  if (ready) await page.waitForSelector(ready, { timeout: 30_000 });
  if (beforeShot) await beforeShot(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `docs/screenshots/${file}` });
  await context.close();
  console.log(`captured ${file}`);
}

await shoot({ path: "/", file: "home.png", ready: "h1", viewport: { width: 1440, height: 950 } });
await shoot({
  path: "/explore",
  file: "explore.png",
  ready: "[data-testid=tool-card]",
  viewport: { width: 1440, height: 950 },
});
await shoot({
  path: "/open-source",
  file: "open-source.png",
  ready: "[data-testid=oss-row]",
  viewport: { width: 1440, height: 950 },
});
await shoot({
  path: "/stack-builder?type=saas",
  file: "stack-builder.png",
  ready: "[data-testid=stack-layer]",
  viewport: { width: 1440, height: 950 },
  beforeShot: async (page) => {
    // The type picker sits above the recommended stack; frame the layers.
    await page.getByText("Your recommended stack", { exact: true }).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.evaluate(() => window.scrollBy(0, -20));
  },
});
await shoot({
  path: "/category/ai-cli",
  file: "ai-cli.png",
  ready: "[data-testid=tool-card]",
  viewport: { width: 1440, height: 950 },
});
await shoot({
  path: "/",
  file: "home-mobile.png",
  ready: "h1",
  viewport: { width: 390, height: 844 },
  mobile: true,
});

await browser.close();

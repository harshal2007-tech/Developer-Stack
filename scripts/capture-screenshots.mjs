// Captures the README screenshots from a running app on :3000.
// Usage: npm run dev:web, then npm run screenshots.
import { chromium } from "@playwright/test";

const base = "http://localhost:3000";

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

async function shoot({ path, file, ready, viewport, mobile = false, light = false }) {
  const context = await browser.newContext({
    viewport,
    colorScheme: "dark",
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1,
  });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("das-theme", "dark");
    } catch {
      // Storage can be unavailable.
    }
  });
  const page = await context.newPage();
  await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded" });
  if (ready) await page.waitForSelector(ready, { timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  if (light) {
    await page.getByTestId("theme-toggle").click();
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(900);
  await page.screenshot({ path: `docs/screenshots/${file}` });
  await context.close();
  console.log(`captured ${file}`);
}

await shoot({ path: "/", file: "home-dark.png", ready: "h1", viewport: { width: 1440, height: 950 } });
await shoot({ path: "/", file: "home-light.png", ready: "h1", viewport: { width: 1440, height: 950 }, light: true });
await shoot({
  path: "/explore",
  file: "explore-dark.png",
  ready: "[data-testid=tool-card]",
  viewport: { width: 1440, height: 950 },
});
await shoot({
  path: "/open-source",
  file: "open-source-dark.png",
  ready: "[data-testid=oss-row]",
  viewport: { width: 1440, height: 950 },
});
await shoot({
  path: "/stack-builder",
  file: "stack-builder-dark.png",
  ready: "h1",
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

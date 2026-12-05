import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = "https://www.haddir.net";
const STORAGE_KEY = "haddir-theme";
const OUTPUT_DIR = path.resolve("artifacts/visual-baseline");
const WIDTHS = [390, 1440];
const HEIGHTS = { 390: 844, 1440: 1000 };
const THEMES = ["light", "dark"];
const EVENT_URL = process.env.EVENT_URL?.trim() || "";
const SUMMARY = [];
const cancelledRequests = [];
const fatalErrors = [];

await mkdir(OUTPUT_DIR, { recursive: true });

function record(label, detail) {
  SUMMARY.push(`- **${label}:** ${detail}`);
}

async function installReadOnlyNetworkGuard(page) {
  await page.route("**/*", async (route) => {
    const request = route.request();
    const method = request.method().toUpperCase();
    if (method === "GET" || method === "HEAD") {
      await route.continue();
      return;
    }
    cancelledRequests.push({
      method,
      url: request.url(),
      resourceType: request.resourceType(),
    });
    await route.abort("blockedbyclient");
  });
}

async function preparePage(context, page) {
  await installReadOnlyNetworkGuard(page);
  await page.addInitScript(({ key, theme }) => {
    try {
      window.localStorage.setItem(key, theme);
    } catch {
      // The verification below will fail clearly if the app cannot apply the requested theme.
    }
  }, { key: STORAGE_KEY, theme: context.__visualTheme });

}

async function disableMotion(page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        scroll-behavior: auto !important;
        caret-color: transparent !important;
      }
      html { scroll-behavior: auto !important; }
    `,
  });
}

async function verifyTheme(page, expectedTheme, label) {
  await page.waitForFunction(() => {
    const root = document.documentElement;
    return root.dataset.theme === "light" || root.dataset.theme === "dark";
  }, { timeout: 15000 }).catch(() => {});

  const actual = await page.evaluate(() => ({
    dataTheme: document.documentElement.dataset.theme || null,
    themeDarkClass: document.documentElement.classList.contains("theme-dark"),
    colorScheme: document.documentElement.style.colorScheme || null,
    storageValue: (() => {
      try { return localStorage.getItem("haddir-theme"); } catch { return null; }
    })(),
  }));

  const applied = actual.dataTheme === expectedTheme
    && actual.themeDarkClass === (expectedTheme === "dark")
    && actual.storageValue === expectedTheme;

  if (!applied) {
    throw new Error(
      `Theme verification failed for ${label}. Expected ${expectedTheme}; ` +
      `observed data-theme=${actual.dataTheme}, theme-dark=${actual.themeDarkClass}, ` +
      `localStorage=${actual.storageValue}, colorScheme=${actual.colorScheme}.`
    );
  }
}

async function waitForStableContent(page, label, requireEventCards = false) {
  await page.locator("#haddir-splash").waitFor({ state: "detached", timeout: 20000 }).catch(() => {});
  if (requireEventCards) {
    const cards = page.locator(
      ".event-list-card[role='button']:visible, .trending-card[role='button']:visible"
    );
    await cards.first().waitFor({ state: "visible", timeout: 30000 });
    const count = await cards.count();
    assert.ok(count > 0, `No rendered event cards were found on ${label}; skeletons are not accepted.`);
  }
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(500);
}

async function capture(page, pageName, theme, width, response) {
  const status = response?.status() ?? "no-response";
  if (status === 404) {
    record(`${pageName} / ${theme} / ${width}px`, "HTTP 404 — skipped; this does not fail the workflow.");
    return false;
  }
  if (!response || status < 200 || status >= 400) {
    const message = `${pageName} returned HTTP ${status}`;
    fatalErrors.push(message);
    record(`${pageName} / ${theme} / ${width}px`, `ERROR — ${message}`);
    return false;
  }

  await verifyTheme(page, theme, `${pageName} at ${width}px`);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, `${pageName}__${theme}__${width}.png`),
    fullPage: true,
    animations: "disabled",
  });
  record(`${pageName} / ${theme} / ${width}px`, `captured (HTTP ${status}, fullPage)`);
  return true;
}

async function createContext(browser, theme, width) {
  const context = await browser.newContext({
    viewport: { width, height: HEIGHTS[width] },
    deviceScaleFactor: 1,
    locale: "ar",
    timezoneId: "Africa/Khartoum",
    colorScheme: theme,
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  context.__visualTheme = theme;
  return context;
}

const browser = await chromium.launch({ headless: true });
try {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const context = await createContext(browser, theme, width);
      try {
        const home = await context.newPage();
        await preparePage(context, home);
        const homeHttpResponse = await home.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 45000 });
        await disableMotion(home);
        if (homeHttpResponse?.status() === 404) {
          await capture(home, "home", theme, width, homeHttpResponse);
        } else {
          await waitForStableContent(home, "home", true);
          await capture(home, "home", theme, width, homeHttpResponse);

          let eventTarget = EVENT_URL;
          if (!eventTarget) {
            const firstCard = home.locator(
              ".event-list-card[role='button']:visible, .trending-card[role='button']:visible"
            ).first();
            const ariaLabel = await firstCard.getAttribute("aria-label");
            if (!ariaLabel?.startsWith("عرض تفاصيل ")) {
              throw new Error("Could not identify the first public event card on the homepage.");
            }
            const eventTitle = ariaLabel.slice("عرض تفاصيل ".length);
            await firstCard.click();
            await home.getByRole("heading", { name: eventTitle, level: 1 }).waitFor({ state: "visible", timeout: 20000 });
            await waitForStableContent(home, "event detail");
            await capture(home, "event", theme, width, homeHttpResponse);
          } else {
            const parsedEventUrl = new URL(eventTarget, BASE_URL);
            if (parsedEventUrl.origin !== new URL(BASE_URL).origin) {
              throw new Error("The optional event_url must use the same origin as https://www.haddir.net.");
            }
            const eventPage = await context.newPage();
            await preparePage(context, eventPage);
            const eventResponse = await eventPage.goto(parsedEventUrl.toString(), { waitUntil: "domcontentloaded", timeout: 45000 });
            await disableMotion(eventPage);
            await waitForStableContent(eventPage, "event detail");
            await capture(eventPage, "event", theme, width, eventResponse);
            await eventPage.close();
          }
        }

        const about = await context.newPage();
        await preparePage(context, about);
        const aboutResponse = await about.goto(new URL("/about", BASE_URL).toString(), {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await disableMotion(about);
        await waitForStableContent(about, "about");
        await capture(about, "about", theme, width, aboutResponse);
        await about.close();
        await home.close();
      } catch (error) {
        fatalErrors.push(`${theme} / ${width}px: ${error.stack || error.message}`);
        record(`${theme} / ${width}px`, `FATAL — ${error.message}`);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

record("Cancelled non-GET/HEAD requests", String(cancelledRequests.length));
for (const request of cancelledRequests) {
  record("Cancelled request", `${request.method} ${request.url} (${request.resourceType})`);
}

const report = [
  "# Haddir visual baseline summary",
  "",
  `- Site: ${BASE_URL}`,
  `- Requested themes: ${THEMES.join(", ")}`,
  `- Viewport widths: ${WIDTHS.join(", ")}px`,
  `- Theme storage key: ${STORAGE_KEY}`,
  `- Fixed event URL input: ${EVENT_URL || "not provided; first visible event card is opened"}`,
  `- Non-GET/HEAD requests cancelled: ${cancelledRequests.length}`,
  `- Fatal errors: ${fatalErrors.length}`,
  "",
  "## Capture results",
  ...SUMMARY,
  "",
  "## Cancelled requests",
  ...(cancelledRequests.length
    ? cancelledRequests.map((request) => `- ${request.method} ${request.url} (${request.resourceType})`)
    : ["- None"]),
  "",
  "## Fatal errors",
  ...(fatalErrors.length ? fatalErrors.map((error) => `- ${error}`) : ["- None"]),
  "",
].join("\n");

await writeFile(path.join(OUTPUT_DIR, "summary.md"), report, "utf8");
console.log(report);

if (fatalErrors.length > 0) {
  process.exitCode = 1;
}

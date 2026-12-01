import playwright from "file:///C:/Users/Rawan.Balushi.RAWAN/AppData/Local/npm-cache/_npx/c61c9351a0dbcfa7/node_modules/playwright/index.js";

const { chromium } = playwright;
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = dirname(fileURLToPath(import.meta.url));
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const notes = [];

function note(ok, message) {
  notes.push(`${ok ? "ok" : "FAIL"} ${message}`);
}

await page.goto("http://localhost:5180/", { waitUntil: "networkidle" });
await page.waitForSelector(".ingot-figure");
note((await page.locator(".bar")).count() === 3, "home has three bars");
await page.screenshot({ path: join(out, "home-ar-desktop.png") });

await page.getByRole("link", { name: /رحلة اقتناء الذهب/ }).click();
await page.waitForSelector(".bars span");
const before = await page.locator(".stepper strong").first().innerText();
await page.locator(".stepper button").nth(1).click();
const after = await page.locator(".stepper strong").first().innerText();
note(before !== after, `journey stepper ${before} -> ${after}`);
await page.getByRole("button", { name: "تشغيل التراكم" }).click();
await page.waitForTimeout(1000);
await page.screenshot({ path: join(out, "journey-ar-desktop.png"), fullPage: true });

await page.goto("http://localhost:5180/invest", { waitUntil: "networkidle" });
await page.waitForSelector(".ingot-figure");
const worth = await page.locator(".ingot-figure").innerText();
await page.locator("#grams").fill("3");
await page.waitForTimeout(900);
const worthNext = await page.locator(".ingot-figure").innerText();
note(worth !== worthNext, `invest worth ${worth} -> ${worthNext}`);
note((await page.locator("table").count()) === 1, "invest table present");
note((await page.locator(".series.value").count()) === 1, "value series drawn");
note((await page.locator(".series.cost").count()) === 1, "cost series drawn");
await page.screenshot({ path: join(out, "invest-ar-desktop.png"), fullPage: true });

await page.goto("http://localhost:5180/maze", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "ابدأ المتاهة" }).click();
await page.waitForTimeout(400);
const errors = await page.locator(".text-bad").allInnerTexts();
note(errors.length >= 1, `maze validation: ${errors.join(" | ")}`);
await page.screenshot({ path: join(out, "maze-ar-desktop.png"), fullPage: true });

await page.goto("http://localhost:5180/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "English" }).click();
await page.waitForSelector("text=Gold price now");
note((await page.locator("html").getAttribute("dir")) === "ltr", "english is ltr");
await page.screenshot({ path: join(out, "home-en-desktop.png") });

await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: join(out, "home-en-mobile.png"), fullPage: true });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
note(overflow <= 1, `mobile overflow ${overflow}px`);

await page.getByRole("button", { name: "العربية" }).click();
await page.waitForSelector("text=سعر الذهب الآن");
await page.screenshot({ path: join(out, "home-ar-mobile.png"), fullPage: true });

await browser.close();
console.log(notes.join("\n"));

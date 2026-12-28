// Full-page shots of the landing at 390 / 768 / 1440, light and dark.
// usage: URL=http://localhost:3001 node scripts/landing-shots.mjs [outDir]
import { mkdirSync } from "node:fs";
import { launch } from "./launch-browser.mjs";

const URL = process.env.URL ?? "http://localhost:3001";
const out = process.argv[2] ?? "screenshots/landing";
mkdirSync(out, { recursive: true });
const browser = await launch();
const errors = [];
for (const mode of ["light", "dark"]) {
  for (const width of [1440, 768, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, colorScheme: mode, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${mode}/${width}: ${e.message}`));
    p.on("console", (m) => m.type() === "error" && errors.push(`${mode}/${width} console: ${m.text()}`));
    await p.goto(URL + "/", { waitUntil: "load", timeout: 240000 });
    await p.waitForFunction(() => typeof self.next === "object", null, { timeout: 240000 });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/hero-${width}-${mode}.png` });
    // scroll through so every reveal fires, then shoot the whole page
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 500) {
      await p.evaluate((v) => window.scrollTo(0, v), y);
      await p.waitForTimeout(160);
    }
    await p.waitForTimeout(1500);
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/full-${width}-${mode}.png`, fullPage: true });
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) errors.push(`${mode}/${width}: horizontal overflow ${overflow}px`);
    await ctx.close();
  }
}
await browser.close();
console.log(errors.length ? errors.join("\n") : "no errors");

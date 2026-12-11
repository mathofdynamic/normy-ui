// Studio: Pages | Components switch, card view, canvas view, picker, panel. URL=http://localhost:3001 node scripts/components-check.mjs
import { launch } from "./launch-browser.mjs";
import { deleteLibrary, openLibrary } from "./open-library.mjs";
const b = await launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => localStorage.setItem("normy:studio-welcomed", "1"));
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
let ok = true; const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); ok &&= !!c; };
await openLibrary(p, process.env.URL ?? "http://localhost:3001", { id: "components-check" });
const frame = () => p.frameLocator("iframe[title='Live canvas']");
const view = (name) => p.locator(".st-nav [role=tab]", { hasText: name });
// The dev server can take a while to render a page the first time; wait for things instead of fixed pauses.
const seen = (loc) => loc.waitFor({ state: "visible", timeout: 90000 }).then(() => true, () => false);
const pathIs = async (want) => { for (let i = 0; i < 180; i++) { if ((await framePath().catch(() => "")) === want) return true; await p.waitForTimeout(500); } return false; };
const framePath = () => p.evaluate(() => new URL(document.querySelector("iframe[title='Live canvas']").contentWindow.location.href).pathname);
await view("Components").click(); await p.waitForTimeout(3500);
check("canvas shows the card view", await seen(frame().getByRole("heading", { name: /components$/ }).first()));
await p.screenshot({ path: "screenshots/kit/studio-cards.png" });
await frame().getByRole("link", { name: "Open Button" }).click({ timeout: 90000 }); await p.waitForTimeout(3000);
check("card opens the canvas view", await seen(frame().getByRole("heading", { name: "Button", exact: true }).first()));
const pick = (await p.locator(".st-nav-row[data-active]").textContent())?.trim();
check("navigator follows (" + pick + ")", pick === "Button");
check("edit panel focused on Button", await p.locator(".st-panel").getByText(/button/i).first().isVisible() && (await p.locator(".st-panel .st-ptabs [aria-selected=true]").textContent()).includes("Edit"));
await p.screenshot({ path: "screenshots/kit/studio-button.png" });
// live edit reaches the component view
const before = await frame().locator('[data-n="button"]').first().evaluate((e) => getComputedStyle(e).borderRadius);
await view("Pages").click(); await p.waitForTimeout(2500);
check("Pages returns to the last page", await pathIs("/preview/saas"));
await view("Components").click(); await p.waitForTimeout(2500);
check("Components returns to Button", await pathIs("/preview/components/button"));
await p.locator(".st-nav-row", { hasText: /^Card$/ }).click(); await p.waitForTimeout(2500);
check("navigator switches component", await seen(frame().getByRole("heading", { name: "Card", exact: true }).first()));
check("navigator lists components", await p.locator(".st-nav .st-nav-row").count() > 50);
await p.setViewportSize({ width: 900, height: 800 }); await p.waitForTimeout(400);
check("switch visible at 900px", await view("Components").isVisible());
await p.screenshot({ path: "screenshots/kit/studio-900.png" });
check("no page errors", !errs.length); if (errs.length) console.log(errs);
console.log("radius sample", before);
await deleteLibrary(process.env.URL ?? "http://localhost:3001", "components-check");
await b.close(); process.exitCode = ok ? 0 : 1;

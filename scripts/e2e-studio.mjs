// End-to-end check of the Studio: libraries workspace → setup wizard → editor → versions → export.
// Run via: bash scripts/with-server.sh node scripts/e2e-studio.mjs   (or URL=http://localhost:3001 node scripts/e2e-studio.mjs)
import { launch } from "./launch-browser.mjs";
import { deleteLibrary, waitForCanvas } from "./open-library.mjs";

const BASE = process.env.URL ?? "http://localhost:3100";
const ID = "e2e-test";
// Checks go through the API, so they work with any storage (files locally, D1 on Cloudflare).
const saved = async () => (await fetch(`${BASE}/api/systems/${ID}`)).ok;
const versionCount = async () => ((await (await fetch(`${BASE}/api/systems/${ID}/versions`)).json()).versions ?? []).length;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) process.exitCode = 1;
};

await deleteLibrary(BASE, ID);
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  if (!sessionStorage.getItem("e2e")) {
    localStorage.clear();
    sessionStorage.setItem("e2e", "1");
  }
});
const p = await ctx.newPage();
p.setDefaultNavigationTimeout(180000);
p.setDefaultTimeout(90000); // the dev server compiles pages on first use, which is slow on a busy machine
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));

// 0. Workspace
await p.goto(`${BASE}/studio`, { waitUntil: "load" });
await p.waitForSelector(".ws-shell", { timeout: 120000 });
ok(await p.getByRole("button", { name: "New library" }).first().isVisible(), "workspace shows New library");

// 1. Setup wizard: kind of site → style → colour → type → motion → create
await p.getByRole("button", { name: "New library" }).first().click();
await p.waitForURL(/\/studio\/new/);
await p.getByRole("radio", { name: /Product or SaaS site/ }).click();
await p.getByLabel("Library name").fill("E2E Test");
await p.getByRole("button", { name: /Continue/ }).click();
ok((await p.getByText("Made for product or saas site").count()) > 0, "style step lists styles made for the chosen kind");
await p.getByRole("radio", { name: /Brutalist/ }).click();
await p.getByRole("button", { name: /Fine-tune first/ }).click();
await p.getByRole("radio", { name: "Violet" }).click();
const previewBtn = p.frameLocator("iframe[title='Live preview of your library']").locator('[data-n-id="hero-cta"]');
await previewBtn.waitFor({ state: "visible", timeout: 60000 }).catch(() => {});
let previewAccent = "";
for (let i = 0; i < 20; i++) {
  previewAccent = await previewBtn.evaluate((el) => getComputedStyle(el).backgroundColor).catch(() => "");
  if (previewAccent && previewAccent !== "rgba(0, 0, 0, 0)") break;
  await p.waitForTimeout(300);
}
ok(!!previewAccent && previewAccent !== "rgba(0, 0, 0, 0)", `live preview renders the library (${previewAccent})`);
await p.getByRole("button", { name: /Continue/ }).click();
await p.getByRole("button", { name: /Continue/ }).click();
await p.getByRole("button", { name: /Create library/ }).click();
await p.waitForURL(new RegExp(`/studio/${ID}`), { timeout: 240000 });
ok(await saved(), "Create library saved e2e-test");

// 2. Editor opens with the quick tour; navigator left, properties right
await p.waitForSelector("iframe[title='Live canvas']", { timeout: 120000 });
await p.getByRole("dialog").first().waitFor({ timeout: 90000 }).catch(() => {});
ok((await p.getByRole("dialog").count()) > 0, "quick tour shown after setup");
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
const navX = (await p.locator(".st-nav").boundingBox())?.x ?? 999;
const panelX = (await p.locator(".st-panel").boundingBox())?.x ?? 0;
ok(navX < 50 && panelX > 900, `navigator left (${navX}), properties right (${panelX})`);

// By title: Next keeps the setup page mounted (hidden) after navigating, so its preview iframe is still around.
const frame = async () => (await p.$("iframe[title='Live canvas']"))?.contentFrame();
let f = await frame();
ok(!!f, "canvas iframe loaded a preview page");

// 3. Select mode → click the hero CTA → Edit targets "Every button"
f = await waitForCanvas(p);
const cta = f.locator('[data-n-id="hero-cta"]');
await cta.waitFor({ state: "visible", timeout: 60000 });
await p.waitForTimeout(1500); // let entrance animations settle
await p.getByRole("button", { name: "Select" }).click();
await p.waitForTimeout(300);
await cta.click();
await p.waitForTimeout(600);
const chip = await p.locator(".st-dock-chip").textContent();
ok(/Every button/.test(chip ?? ""), `select picked the component: ${chip}`);

// 4. "Just this one" → radius → only that instance changes, live
await p.locator(".st-choice-hit", { hasText: "Just this one" }).click();
await p.waitForTimeout(200);
await p.getByLabel("Search properties").fill("radius");
await p.waitForTimeout(300);
const linked = p.locator('.st-prop button[aria-label^="Radius: linked"]').first();
if (await linked.count()) await linked.click();
await p.locator('.st-prop input[aria-label="Radius"]').first().fill("22px");
await p.waitForTimeout(700);
const r1 = await f.locator('[data-n-id="hero-cta"]').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
ok(r1 === "22px", `instance rule applied live in canvas (radius=${r1})`);

// 5. Undo / redo
await p.getByRole("button", { name: "Undo" }).click();
await p.waitForTimeout(600);
const r2 = await f.locator('[data-n-id="hero-cta"]').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
ok(r2 !== "22px", `undo reverted (radius=${r2})`);
await p.getByRole("button", { name: "Redo" }).click();
await p.waitForTimeout(400);

// 6. Style tab: brand colour re-skins the canvas, and autosave reaches the disk
await p.getByRole("tab", { name: "Style" }).click();
await p.waitForTimeout(300);
const before = await f.locator('[data-n-id="hero-cta"]').evaluate((el) => getComputedStyle(el).backgroundColor);
await p.getByRole("radio", { name: "Green" }).click();
await p.waitForTimeout(700);
const after = await f.locator('[data-n-id="hero-cta"]').evaluate((el) => getComputedStyle(el).backgroundColor);
ok(before !== after, `brand colour re-skinned canvas (${before} → ${after})`);
await p.waitForSelector('.st-status[data-state="saved"]', { timeout: 15000 }).catch(() => {});
const disk = await (await fetch(`${BASE}/api/systems/${ID}`)).json();
ok(disk.system?.rules?.some((r) => r.scope?.instance === "hero-cta"), "autosave wrote the edit to disk");

// 7. Restyle from a starter keeps the library's identity
await p.locator(".st-starter", { hasText: "Terminal" }).first().click();
await p.waitForTimeout(1200);
f = await frame();
const font = await f.locator("h1").first().evaluate((el) => getComputedStyle(el).fontFamily);
ok(/jetbrains|mono/i.test(font), `starter applied to canvas (h1 font=${font.slice(0, 40)})`);
ok((await p.getByLabel("Library name").inputValue()) === "E2E Test", "restyle kept the library name");

// 8. Save version (Ctrl S) → snapshot on disk
const vBefore = await versionCount();
await p.keyboard.press("Control+s");
for (let i = 0; i < 20 && (await versionCount()) === vBefore; i++) await p.waitForTimeout(300);
ok((await versionCount()) > vBefore, "Ctrl S saved a version");

// 9. Themed menus: main menu opens, Export dialog shows the Agent Kit + CSS
await p.getByRole("button", { name: "Main menu" }).click();
ok(await p.getByRole("menuitem", { name: /Versions/ }).isVisible(), "main menu opens");
await p.keyboard.press("Escape");
await p.locator(".st-top").getByRole("button", { name: "Export" }).click();
await p.waitForTimeout(500);
const skill = await p.locator(".st-kit pre").textContent();
ok((skill ?? "").includes("## The contract"), "export dialog previews the agent skill");
const code = await p.locator(".st-code:not(.st-code-tall)").textContent();
ok((code ?? "").includes("--n-color-accent"), "export dialog produced CSS");
await p.keyboard.press("Escape");

// 10. Back in the workspace the library is listed
await p.goto(`${BASE}/studio`, { waitUntil: "load" });
await p.waitForSelector(".ws-card", { timeout: 60000 });
ok(await p.locator(".ws-card", { hasText: "E2E Test" }).first().isVisible(), "workspace lists the new library");

ok(errors.length === 0, `no page errors (${errors.slice(0, 2).join(" | ")})`);
await b.close();
await deleteLibrary(BASE, ID);

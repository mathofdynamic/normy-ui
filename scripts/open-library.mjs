// Test helper: make sure a library exists on disk and open it in the Studio editor.
// The Studio's home (/studio) is the libraries workspace; the editor lives at /studio/<id>.

/** Create (or reset) library `id` through the API. */
export async function ensureLibrary(base, id = "e2e-lib", name = "E2E Library") {
  const now = new Date().toISOString();
  const system = { schema: 1, meta: { id, name, createdAt: now, updatedAt: now }, tokens: {}, dark: {}, rules: [], components: {} };
  const r = await fetch(`${base}/api/systems?overwrite=1`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ system, note: "test setup" }) });
  if (!r.ok) throw new Error(`could not create library ${id}: ${r.status} ${await r.text()}`);
  return id;
}

export async function deleteLibrary(base, id = "e2e-lib") {
  await fetch(`${base}/api/systems/${id}`, { method: "DELETE" }).catch(() => {});
}

/** Open the editor for `id` (creating it first) and wait for the canvas. */
export async function openLibrary(p, base, { id = "e2e-lib", name, waitUntil = "load", settle = 3000 } = {}) {
  await ensureLibrary(base, id, name);
  await p.goto(`${base}/studio/${id}`, { waitUntil });
  await p.waitForSelector("iframe[title='Live canvas']", { timeout: 120000 });
  await waitForCanvas(p);
  await p.waitForTimeout(settle);
  return id;
}

/** Wait until the canvas page has hydrated (its runtime answers the Studio). Slow in dev on a busy machine. */
export async function waitForCanvas(p, timeout = 240000) {
  const el = await p.waitForSelector("iframe[title='Live canvas']", { timeout });
  const f = await el.contentFrame();
  await f.waitForFunction(() => typeof self.next === "object", null, { timeout, polling: 500 });
  return f;
}

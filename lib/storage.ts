import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseSystem } from "@/engine/system";
import type { DesignSystem } from "@/engine/types";

/* Saved design systems ("libraries").
 *
 * Two backends behind one API:
 *  - Local (next dev / next start): files on disk, design-systems/<id>/system.json + versions/<stamp>.json
 *  - Cloudflare (the online build): the D1 database bound as `DB` in wrangler.jsonc
 * The Cloudflare one is picked when the request runs on Cloudflare and has that binding. */

const safe = (id: string) => {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) throw new Error("Invalid system id");
  return id;
};
const safeVersion = (version: string) => {
  if (!/^[0-9TZ-]+$/.test(version)) throw new Error("Invalid version");
  return version;
};

export interface SystemSummary {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  updatedAt: string;
  versions: number;
  rules: number;
  tokens: number;
  /** The whole system, for thumbnails (only with listSystems({ full: true })). */
  system?: DesignSystem;
}

interface Backend {
  /** Every saved system as raw JSON, with its version count. */
  list(): Promise<Array<{ id: string; raw: string; versions: number }>>;
  get(id: string): Promise<string | null>;
  put(id: string, raw: string, updatedAt: string): Promise<void>;
  addVersion(id: string, version: string, raw: string): Promise<void>;
  versions(id: string): Promise<Array<{ version: string; raw: string }>>;
  version(id: string, version: string): Promise<string | null>;
  remove(id: string): Promise<void>;
}

/* ---------------- local disk ---------------- */

const ROOT = path.join(process.cwd(), "design-systems");
const dir = (id: string) => path.join(ROOT, safe(id));
const readOrNull = (file: string) => readFile(file, "utf8").catch(() => null);

const disk: Backend = {
  async list() {
    await mkdir(ROOT, { recursive: true });
    const ids = (await readdir(ROOT, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
    const out: Array<{ id: string; raw: string; versions: number }> = [];
    for (const id of ids) {
      const raw = await readOrNull(path.join(ROOT, id, "system.json"));
      if (!raw) continue;
      const versions = (await readdir(path.join(ROOT, id, "versions")).catch(() => [])).filter((f) => f.endsWith(".json")).length;
      out.push({ id, raw, versions });
    }
    return out;
  },
  get: (id) => readOrNull(path.join(dir(id), "system.json")),
  async put(id, raw) {
    await mkdir(path.join(dir(id), "versions"), { recursive: true });
    await writeFile(path.join(dir(id), "system.json"), raw, "utf8");
  },
  async addVersion(id, version, raw) {
    await mkdir(path.join(dir(id), "versions"), { recursive: true });
    await writeFile(path.join(dir(id), "versions", `${version}.json`), raw, "utf8");
  },
  async versions(id) {
    const vd = path.join(dir(id), "versions");
    const files = (await readdir(vd).catch(() => [] as string[])).filter((f) => f.endsWith(".json"));
    return Promise.all(files.map(async (f) => ({ version: f.replace(/\.json$/, ""), raw: (await readOrNull(path.join(vd, f))) ?? "" })));
  },
  version: (id, version) => readOrNull(path.join(dir(id), "versions", `${safeVersion(version)}.json`)),
  async remove(id) {
    await rm(dir(id), { recursive: true, force: true });
  },
};

/* ---------------- Cloudflare D1 ---------------- */

/** The slice of the D1 API we use (avoids a dependency on @cloudflare/workers-types). */
interface D1 {
  prepare(sql: string): { bind(...values: unknown[]): D1Stmt } & D1Stmt;
  batch(stmts: D1Stmt[]): Promise<unknown>;
}
interface D1Stmt {
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS systems (id TEXT PRIMARY KEY, json TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS versions (id TEXT NOT NULL, version TEXT NOT NULL, json TEXT NOT NULL, PRIMARY KEY (id, version))",
];

function d1Backend(db: D1): Backend {
  let ready: Promise<unknown> | null = null;
  const init = () => (ready ??= db.batch(SCHEMA.map((s) => db.prepare(s))));
  return {
    async list() {
      await init();
      const { results } = await db.prepare("SELECT s.id AS id, s.json AS raw, (SELECT COUNT(*) FROM versions v WHERE v.id = s.id) AS versions FROM systems s").all<{ id: string; raw: string; versions: number }>();
      return results;
    },
    async get(id) {
      await init();
      return (await db.prepare("SELECT json FROM systems WHERE id = ?").bind(safe(id)).first<{ json: string }>())?.json ?? null;
    },
    async put(id, raw, updatedAt) {
      await init();
      await db.prepare("INSERT INTO systems (id, json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at").bind(safe(id), raw, updatedAt).run();
    },
    async addVersion(id, version, raw) {
      await init();
      await db.prepare("INSERT OR REPLACE INTO versions (id, version, json) VALUES (?, ?, ?)").bind(safe(id), safeVersion(version), raw).run();
    },
    async versions(id) {
      await init();
      const { results } = await db.prepare("SELECT version, json AS raw FROM versions WHERE id = ?").bind(safe(id)).all<{ version: string; raw: string }>();
      return results;
    },
    async version(id, version) {
      await init();
      return (await db.prepare("SELECT json FROM versions WHERE id = ? AND version = ?").bind(safe(id), safeVersion(version)).first<{ json: string }>())?.json ?? null;
    },
    async remove(id) {
      await init();
      await db.batch([db.prepare("DELETE FROM versions WHERE id = ?").bind(safe(id)), db.prepare("DELETE FROM systems WHERE id = ?").bind(safe(id))]);
    },
  };
}

/** D1 when running on Cloudflare with the `DB` binding, otherwise the local disk. */
async function backend(): Promise<Backend> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const db = (env as unknown as { DB?: D1 }).DB;
    if (db) return d1Backend(db);
  } catch {
    /* not on Cloudflare */
  }
  return disk;
}

/* ---------------- public API ---------------- */

export async function listSystems({ full = false }: { full?: boolean } = {}): Promise<SystemSummary[]> {
  const out: SystemSummary[] = [];
  for (const { id, raw, versions } of await (await backend()).list()) {
    try {
      const s = parseSystem(JSON.parse(raw));
      out.push({ id, name: s.meta.name, description: s.meta.description, tags: s.meta.tags, updatedAt: s.meta.updatedAt, versions, rules: s.rules.length, tokens: Object.keys(s.tokens).length + Object.keys(s.dark).length, ...(full ? { system: s } : null) });
    } catch {
      /* skip broken entries */
    }
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getSystem(id: string): Promise<DesignSystem> {
  const raw = await (await backend()).get(safe(id));
  if (!raw) throw new Error(`No system "${id}"`);
  return parseSystem(JSON.parse(raw));
}

export async function exists(id: string) {
  try {
    return !!(await (await backend()).get(safe(id)));
  } catch {
    return false;
  }
}

/** Save the current system. Writes an immutable snapshot unless `snapshot` is false (autosave). */
export async function saveSystem(system: DesignSystem, note?: string, { snapshot = true }: { snapshot?: boolean } = {}): Promise<{ version: string | null }> {
  const s = parseSystem(system);
  const b = await backend();
  await b.put(safe(s.meta.id), JSON.stringify(s, null, 2), s.meta.updatedAt);
  if (!snapshot) return { version: null };
  const version = new Date().toISOString().replace(/[:.]/g, "-");
  await b.addVersion(s.meta.id, version, JSON.stringify({ note: note ?? "", system: s }, null, 2));
  return { version };
}

export async function listVersions(id: string): Promise<Array<{ version: string; note: string; size: number }>> {
  try {
    const rows = await (await backend()).versions(safe(id));
    return rows
      .map(({ version, raw }) => {
        let note = "";
        try {
          note = JSON.parse(raw).note ?? "";
        } catch {
          /* ignore */
        }
        return { version, note, size: raw.length };
      })
      .sort((a, b) => b.version.localeCompare(a.version));
  } catch {
    return [];
  }
}

export async function getVersion(id: string, version: string): Promise<DesignSystem> {
  const raw = await (await backend()).version(safe(id), safeVersion(version));
  if (!raw) throw new Error(`No version "${version}"`);
  const parsed = JSON.parse(raw);
  return parseSystem(parsed.system ?? parsed);
}

export async function deleteSystem(id: string) {
  await (await backend()).remove(safe(id));
}

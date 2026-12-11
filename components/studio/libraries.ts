"use client";

import { cloneSystem, parseSystem } from "@/engine/system";
import type { DesignSystem } from "@/engine/types";

/* ------------------------------------------------------------------ *
 * Libraries: each design system the user builds is a "library" on disk
 * (design-systems/<id>/). The workspace lists them; the editor opens one
 * at /studio/<id> and autosaves it. "Save version" adds a snapshot.
 * ------------------------------------------------------------------ */

export interface LibrarySummary {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  updatedAt: string;
  versions: number;
  rules: number;
  tokens: number;
  system?: DesignSystem;
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? r.statusText);
  return j as T;
}

export const editorPath = (id: string) => `/studio/${id}`;

export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "library";

export async function listLibraries(): Promise<LibrarySummary[]> {
  return (await api<{ systems: LibrarySummary[] }>("/api/systems?full=1")).systems;
}

export async function getLibrary(id: string): Promise<DesignSystem> {
  return (await api<{ system: DesignSystem }>(`/api/systems/${id}`)).system;
}

/** Create a library on disk, picking a free id from its name. Returns the id. */
export async function createLibrary(system: DesignSystem, note = "created"): Promise<string> {
  const base = slug(system.meta.name);
  for (let i = 0; i < 50; i++) {
    const id = i === 0 ? base : `${base}-${i + 1}`;
    const r = await fetch("/api/systems", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ system: { ...system, meta: { ...system.meta, id } }, note }) });
    if (r.ok) return id;
    if (r.status !== 409) throw new Error((await r.json().catch(() => ({}))).error ?? r.statusText);
  }
  throw new Error("Could not find a free name for this library.");
}

/** Write the library without adding a version (autosave). */
export async function autosaveLibrary(system: DesignSystem): Promise<void> {
  await api(`/api/systems/${system.meta.id}`, { method: "PUT", body: JSON.stringify({ system, snapshot: false }) });
}

/** Write the library and keep a version you can return to. */
export async function saveVersion(system: DesignSystem, note?: string): Promise<void> {
  await api(`/api/systems/${system.meta.id}`, { method: "PUT", body: JSON.stringify({ system, note }) });
}

export async function deleteLibrary(id: string): Promise<void> {
  await api(`/api/systems/${id}`, { method: "DELETE" });
  forgetRecent(id);
}

export async function duplicateLibrary(id: string): Promise<string> {
  const s = await getLibrary(id);
  return createLibrary(cloneSystem(s, { name: `${s.meta.name} copy` }), `duplicated from ${id}`);
}

export async function renameLibrary(id: string, name: string): Promise<void> {
  const s = await getLibrary(id);
  await autosaveLibrary({ ...s, meta: { ...s.meta, name, updatedAt: new Date().toISOString() } });
}

export async function importLibrary(file: File): Promise<string> {
  const s = parseSystem(JSON.parse(await file.text()));
  return createLibrary(s, "imported");
}

export function downloadJson(system: DesignSystem) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(system, null, 2)], { type: "application/json" }));
  a.download = `${system.meta.id}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Restyle a library from a starter look, keeping the library's own identity, name and guide. */
export function restyleFrom(current: DesignSystem, starter: DesignSystem): DesignSystem {
  const next = cloneSystem(starter, {});
  return {
    ...next,
    meta: { ...current.meta, basedOn: starter.meta.id, updatedAt: new Date().toISOString() },
    ...(current.guide ? { guide: current.guide } : {}),
  };
}

/* ---------------- recently opened (this browser) ---------------- */

const RECENT_KEY = "normy:recent-libraries";

export function recentMap(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function touchRecent(id: string) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify({ ...recentMap(), [id]: Date.now() }));
  } catch {
    /* ignore */
  }
}
function forgetRecent(id: string) {
  try {
    const m = recentMap();
    delete m[id];
    localStorage.setItem(RECENT_KEY, JSON.stringify(m));
  } catch {
    /* ignore */
  }
}

/* ---------------- the old single draft (before libraries) ---------------- */

const LEGACY_DRAFT = "normy:studio-draft";

/** Turn the pre-workspace browser draft into a library on disk, once. */
export async function migrateLegacyDraft(): Promise<string | null> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(LEGACY_DRAFT);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    const sys = parseSystem(d.system);
    const onDisk = await fetch(`/api/systems/${sys.meta.id}`).then((r) => r.ok);
    // A draft of a library that is already on disk: keep the draft's edits in it.
    const id = onDisk && d.savedId === sys.meta.id ? (await autosaveLibrary(sys), sys.meta.id) : await createLibrary({ ...sys, meta: { ...sys.meta, name: sys.meta.name || "My library" } }, "from browser draft");
    localStorage.removeItem(LEGACY_DRAFT);
    return id;
  } catch {
    return null;
  }
}

/* ---------------- time ---------------- */

export function timeAgo(iso: string | number): string {
  const t = typeof iso === "number" ? iso : Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 45) return "just now";
  const m = s / 60;
  if (m < 60) return `${Math.round(m)} min ago`;
  const h = m / 60;
  if (h < 24) return `${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"} ago`;
  const d = h / 24;
  if (d < 30) return `${Math.round(d)} day${Math.round(d) === 1 ? "" : "s"} ago`;
  const mo = d / 30;
  if (mo < 12) return `${Math.round(mo)} month${Math.round(mo) === 1 ? "" : "s"} ago`;
  const y = Math.round(mo / 12);
  return `${y} year${y === 1 ? "" : "s"} ago`;
}

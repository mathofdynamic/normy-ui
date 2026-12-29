"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, Button, Text, useToast } from "@/components/normy";
import { diffSystems, type DiffEntry } from "@/engine/diff";
import { agentsBlock, kitInfo, reviewLogMd, skillMd } from "@/engine/kit/docs";
import { guideOf, enabledPacks } from "@/engine/guide";
import { EXPORT_FORMATS, exportSystem, type ExportFormat } from "@/engine/export";
import { parseSystem } from "@/engine/system";
import { READY_STYLES as STARTERS } from "@/engine/systems";
import type { DesignSystem } from "@/engine/types";
import { downloadJson, saveVersion } from "./libraries";
import { Pick } from "./menu";
import { useStudio } from "./store";

/* ---------------- API helpers ---------------- */

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? r.statusText);
  return j as T;
}

/** Save a version of the open library (it is autosaved on disk all the time; a version is a snapshot you can return to). */
export async function saveCurrent(note?: string): Promise<string> {
  const { system, markSaved } = useStudio.getState();
  await saveVersion(system, note ?? "saved");
  markSaved(system, system.meta.id);
  return system.meta.id;
}

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------------- Diff view ---------------- */

export function DiffList({ entries }: { entries: DiffEntry[] }) {
  if (!entries.length) return <p className="st-empty">No differences.</p>;
  return (
    <div>
      {entries.slice(0, 400).map((d) => (
        <div key={d.path} className="st-diff-row">
          <span>
            <Badge size="sm" variant={d.kind === "added" ? "success" : d.kind === "removed" ? "danger" : "info"}>
              {d.kind}
            </Badge>{" "}
            {d.path}
          </span>
          {d.before !== undefined ? <del>− {d.before.slice(0, 160)}</del> : null}
          {d.after !== undefined ? <ins>+ {d.after.slice(0, 160)}</ins> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Versions ---------------- */

export function VersionsPanel() {
  const system = useStudio((s) => s.system);
  const baseline = useStudio((s) => s.baseline);
  const toast = useToast();
  const [versions, setVersions] = useState<Array<{ version: string; note: string }>>([]);
  const [diffA, setDiffA] = useState("baseline");
  const [diff, setDiff] = useState<DiffEntry[] | null>(null);
  const [note, setNote] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const v = await api<{ versions: Array<{ version: string; note: string }> }>(`/api/systems/${system.meta.id}/versions`).catch(() => ({ versions: [] }));
    setVersions(v.versions);
  }, [system.meta.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    void refresh();
  }, [refresh]);

  const dirty = JSON.stringify(system) !== JSON.stringify(baseline);
  const when = (v: string) => {
    const iso = v.replace(/^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, "$1T$2:$3:$4.$5Z");
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
  };

  const doSave = async () => {
    try {
      await saveCurrent(note || undefined);
      setNote("");
      toast({ title: "Version saved", variant: "success" });
      void refresh();
    } catch (e) {
      toast({ title: "Save failed", description: (e as Error).message, variant: "danger" });
    }
  };
  const runDiff = async () => {
    let a: DesignSystem = baseline;
    if (diffA.startsWith("v:")) a = (await api<{ system: DesignSystem }>(`/api/systems/${system.meta.id}/versions/${diffA.slice(2)}`)).system;
    else if (diffA.startsWith("s:")) a = STARTERS.find((s) => s.meta.id === diffA.slice(2)) ?? baseline;
    setDiff(diffSystems(a, system));
  };
  const restore = async (version: string) => {
    const j = await api<{ system: DesignSystem }>(`/api/systems/${system.meta.id}/versions/${version}`);
    useStudio.getState().commit({ ...j.system, meta: { ...system.meta, updatedAt: new Date().toISOString() } }, `restore ${version}`);
    toast({ title: "Version restored", description: "Undo (Ctrl Z) brings back what you had.", variant: "info" });
  };
  const onImport = async (f: File) => {
    try {
      const s = parseSystem(JSON.parse(await f.text()));
      useStudio.getState().commit({ ...s, meta: { ...system.meta, updatedAt: new Date().toISOString() } }, `import ${f.name}`);
      toast({ title: `Imported ${f.name} into this library`, description: "Undo (Ctrl Z) brings back what you had.", variant: "success" });
    } catch (e) {
      toast({ title: "Import failed", description: (e as Error).message, variant: "danger" });
    }
  };

  return (
    <div className="st-lib">
      <section className="st-card">
        <div className="st-card-head">
          <div>
            <b>Save a version</b>
            <small>Your work is saved automatically. A version is a named snapshot you can return to.{dirty ? " There are changes since the last version." : ""}</small>
          </div>
        </div>
        <div className="st-row-ctl">
          <input className="st-in" placeholder="What changed? (optional)" aria-label="Version note" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doSave()} />
          <button type="button" className="st-btn st-btn-primary" onClick={doSave}>
            Save version
          </button>
        </div>
      </section>

      <section className="st-sec st-sec-list">
        <div className="st-sec-head">
          <h3>Versions</h3>
        </div>
        {versions.length === 0 ? <p className="st-empty">No versions yet.</p> : null}
        {versions.slice(0, 20).map((v) => (
          <div key={v.version} className="st-saved">
            <div className="st-item-main">
              <b>{v.note || "Snapshot"}</b>
              <small>{when(v.version)}</small>
            </div>
            <button type="button" className="st-mini" onClick={() => restore(v.version)}>
              Restore
            </button>
          </div>
        ))}
      </section>

      <section className="st-sec">
        <div className="st-sec-head">
          <h3>What changed?</h3>
        </div>
        <div className="st-row-ctl">
          <Pick aria-label="Compare against" value={diffA} onChange={(e) => setDiffA(e.target.value)}>
            <option value="baseline">Last version</option>
            {versions.length ? (
              <optgroup label="Versions">
                {versions.map((v) => (
                  <option key={v.version} value={`v:${v.version}`}>
                    {v.note || "Snapshot"} · {when(v.version)}
                  </option>
                ))}
              </optgroup>
            ) : null}
            <optgroup label="Starter looks">
              {STARTERS.map((s) => (
                <option key={s.meta.id} value={`s:${s.meta.id}`}>
                  {s.meta.name}
                </option>
              ))}
            </optgroup>
          </Pick>
          <button type="button" className="st-btn st-btn-ghost" onClick={runDiff}>
            Compare
          </button>
        </div>
        {diff ? <DiffList entries={diff} /> : null}
      </section>

      <section className="st-sec">
        <div className="st-sec-head">
          <h3>File</h3>
        </div>
        <div className="st-row-ctl st-wrap">
          <button type="button" className="st-btn st-btn-ghost" onClick={() => downloadJson(system)}>
            Download JSON
          </button>
          <button type="button" className="st-btn st-btn-ghost" onClick={() => file.current?.click()}>
            Replace from JSON…
          </button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
        </div>
      </section>
    </div>
  );
}

/* ---------------- Export panel ---------------- */

const SETUP_PROMPT = `I added a design kit to this project: the folder ./normy (unzipped from Normy). Set it up:
1. Add the block in normy/AGENTS.snippet.md to AGENTS.md and to CLAUDE.md (create them if missing).
2. Copy every folder in normy/skills/ into .claude/skills/ and .agents/skills/.
3. Install the dependencies listed in normy/README.md (and playwright as a dev dependency for the audit).
4. Wire the kit into the app exactly as normy/references/setup.md describes.
5. Run node normy/scripts/check.mjs and report what it finds.
From now on, follow normy/SKILL.md for all UI work.`;

type KitDoc = "skill" | "agents" | "log";

function AgentKit() {
  const system = useStudio((s) => s.system);
  const set = useStudio((s) => s.set);
  const [doc, setDoc] = useState<KitDoc>("skill");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const g = guideOf(system);
  const info = kitInfo(system);
  const text = doc === "skill" ? skillMd(system) : doc === "agents" ? agentsBlock(system) : reviewLogMd(system);
  const get = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/kit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ system }) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`);
      const blob = await r.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${info.slug}-agent-kit.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="st-card st-kit" data-testid="agent-kit">
      <div className="st-card-head">
        <b>Agent Kit</b>
        <small>Recommended · for Claude Code, Codex, Cursor and any AI agent</small>
      </div>
      <p className="st-note">
        One folder for your project: the components, the styles, a design skill written from this system and your Guide, and checks the agent must pass before it
        says a page is done.
      </p>
      <ul className="st-kit-list">
        <li><b>SKILL.md</b> — how to design with {system.meta.name}: rules, identity, workflow</li>
        <li><b>Components + CSS</b> — {g.rules.length ? `${g.rules.length} rule${g.rules.length === 1 ? "" : "s"} of your own, ` : ""}{enabledPacks(g).length} rule packs, every component</li>
        <li><b>check + audit</b> — catch raw colours, cut-off text, low contrast, off-system styles</li>
        <li><b>review-log.md</b> — where agents record your corrections</li>
      </ul>
      <div className="st-row-ctl st-wrap">
        <button type="button" className="st-btn st-btn-primary" onClick={() => void get()} disabled={busy}>
          {busy ? "Building…" : "Download Agent Kit (.zip)"}
        </button>
        <button
          type="button"
          className="st-btn st-btn-ghost"
          onClick={() => {
            void navigator.clipboard?.writeText(SETUP_PROMPT);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
        >
          {copied ? "Copied" : "Copy setup prompt"}
        </button>
        <button type="button" className="st-link" onClick={() => set({ panel: "guide", panelOpen: true, dialog: null })}>
          Edit the Guide
        </button>
      </div>
      {err ? <p className="st-note" role="alert">Could not build the kit: {err}</p> : null}
      <ol className="st-steps-list">
        <li>Unzip it in your project root, so you get a <code>normy/</code> folder.</li>
        <li>Paste the setup prompt into your agent. It wires everything in.</li>
        <li>Build as usual. When you correct a design, the agent writes the lesson down; import it back in the Guide.</li>
      </ol>
      <div className="st-seg st-seg-sm" role="tablist" aria-label="Preview kit file">
        {([["skill", "SKILL.md"], ["agents", "AGENTS.md block"], ["log", "review-log.md"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={doc === id} data-active={doc === id ? "" : undefined} onClick={() => setDoc(id)}>
            {label}
          </button>
        ))}
      </div>
      <pre className="st-code st-code-tall">{text}</pre>
    </div>
  );
}

export function ExportPanel() {
  return (
    <div className="st-scroll" style={{ display: "flex", flexDirection: "column", gap: "var(--n-space-3)" }}>
      <AgentKit />
      <h3 className="st-list-title">Other formats</h3>
      <RawExport />
    </div>
  );
}

function RawExport() {
  const system = useStudio((s) => s.system);
  const [format, setFormat] = useState<ExportFormat>("css");
  const text = exportSystem(system, format);
  const meta = EXPORT_FORMATS.find((f) => f.id === format)!;
  return (
    <div className="st-scroll" style={{ display: "flex", flexDirection: "column", gap: "var(--n-space-3)" }}>
      <div className="st-formats" role="radiogroup" aria-label="Export format">
        {EXPORT_FORMATS.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={format === f.id} className="st-tile" data-active={format === f.id ? "" : undefined} onClick={() => setFormat(f.id)}>
            <span className="st-tile-label">{f.label}</span>
            <span className="st-tile-hint">{f.file(system.meta.id)}</span>
          </button>
        ))}
      </div>
      <div className="st-row-ctl st-wrap">
        <button type="button" className="st-btn st-btn-primary" onClick={() => download(meta.file(system.meta.id), text)}>
          Download
        </button>
        <button type="button" className="st-btn st-btn-ghost" onClick={() => navigator.clipboard?.writeText(text)}>
          Copy to clipboard
        </button>
      </div>
      <Text variant="caption">
        {(text.length / 1024).toFixed(1)} KB · {text.split("\n").length} lines
      </Text>
      <pre className="st-code">{text.slice(0, 20000)}{text.length > 20000 ? "\n… (truncated preview — download for the full file)" : ""}</pre>
    </div>
  );
}

/* ---------------- History panel ---------------- */

export function HistoryPanel() {
  const past = useStudio((s) => s.past);
  const future = useStudio((s) => s.future);
  const jump = useStudio((s) => s.jump);
  const undo = useStudio((s) => s.undo);
  const redo = useStudio((s) => s.redo);
  return (
    <div className="st-scroll">
      <div className="st-row-ctl" style={{ marginBottom: "var(--n-space-3)" }}>
        <Button size="xs" variant="outline" icon="arrow-left" onClick={undo} disabled={!past.length}>
          Undo
        </Button>
        <Button size="xs" variant="outline" iconEnd="arrow-right" onClick={redo} disabled={!future.length}>
          Redo
        </Button>
        <Text variant="caption">
          {past.length} steps · {future.length} ahead
        </Text>
      </div>
      {past.length === 0 ? <p className="st-empty">No edits yet.</p> : null}
      {[...past].reverse().map((h, ri) => {
        const i = past.length - 1 - ri;
        return (
          <button key={h.at + ":" + i} type="button" className="st-item" onClick={() => jump(i)} title="Jump back to before this edit">
            <span className="st-mono" style={{ fontSize: "0.625rem", color: "var(--n-color-text-subtle)" }}>
              {new Date(h.at).toLocaleTimeString()}
            </span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.label || "edit"}</span>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, Toaster, useToast } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { DEFAULT_SYSTEM, READY_STYLES as STARTERS } from "@/engine/systems";
import { useChromeTheme } from "./chrome";
import { deleteLibrary, downloadJson, duplicateLibrary, editorPath, getLibrary, importLibrary, listLibraries, migrateLegacyDraft, recentMap, renameLibrary, timeAgo, type LibrarySummary } from "./libraries";
import { Menu, Pick } from "./menu";
import { LibraryCover } from "./system-thumb";

/* ------------------------------------------------------------------ *
 * Workspace: every library you build, like a file browser. Open one to
 * edit it, or start a new one with the setup wizard.
 * ------------------------------------------------------------------ */

type View = "recents" | "all" | "starters";
type Sort = "edited" | "name" | "opened";

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden fill="none">
      <rect x="1" y="1" width="18" height="18" rx="5" fill="currentColor" />
      <circle cx="10" cy="10" r="3.4" fill="var(--n-color-accent)" />
    </svg>
  );
}

function Sidebar({ view, setView, counts, mode, setMode }: { view: View; setView: (v: View) => void; counts: Record<View, number>; mode: "light" | "dark"; setMode: (m: "light" | "dark") => void }) {
  const nav: Array<{ id: View; label: string; icon: Parameters<typeof Icon>[0]["name"] }> = [
    { id: "recents", label: "Recents", icon: "clock" },
    { id: "all", label: "All libraries", icon: "layers" },
    { id: "starters", label: "Styles", icon: "palette" },
  ];
  return (
    <aside className="ws-side">
      <NextLink href="/" className="ws-brand">
        <Logo /> <span>Normy</span>
      </NextLink>
      <nav className="ws-nav" aria-label="Workspace">
        {nav.map((n) => (
          <button key={n.id} type="button" className="ws-nav-item" aria-current={view === n.id ? "page" : undefined} data-active={view === n.id ? "" : undefined} onClick={() => setView(n.id)}>
            <Icon name={n.icon} />
            <span>{n.label}</span>
            {n.id !== "recents" ? <small>{counts[n.id]}</small> : null}
          </button>
        ))}
      </nav>
      <span className="ws-side-spacer" />
      <div className="ws-side-foot">
        <NextLink href="/" className="ws-nav-item">
          <Icon name="home" />
          <span>Normy website</span>
        </NextLink>
        <button type="button" className="ws-nav-item" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
          <Icon name={mode === "dark" ? "sun" : "moon"} />
          <span>{mode === "dark" ? "Light theme" : "Dark theme"}</span>
        </button>
      </div>
    </aside>
  );
}

function LibraryCard({ lib, layout, onOpen, actions }: { lib: LibrarySummary; layout: "grid" | "list"; onOpen: () => void; actions: Parameters<typeof Menu>[0]["items"] }) {
  const more = (
    <Menu
      align="end"
      items={actions}
      trigger={
        <button type="button" className="ws-more" aria-label={`More actions for ${lib.name}`} onClick={(e) => e.stopPropagation()}>
          <Icon name="more-horizontal" />
        </button>
      }
    />
  );
  return (
    <article
      className="ws-card"
      data-layout={layout}
      onContextMenu={(e) => {
        // Right-click opens the same menu as the "⋯" button.
        e.preventDefault();
        (e.currentTarget.querySelector(".ws-more") as HTMLButtonElement | null)?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }));
      }}
    >
      <button type="button" className="ws-card-hit" onClick={onOpen} aria-label={`Open ${lib.name}`} />
      {layout === "grid" ? <span className="ws-card-cover">{lib.system ? <LibraryCover system={lib.system} /> : null}</span> : <span className="ws-card-mini">{lib.system ? <LibraryCover system={lib.system} split={false} /> : null}</span>}
      <span className="ws-card-meta">
        <span className="ws-card-icon">
          <Icon name="layers" />
        </span>
        <span className="ws-card-text">
          <b>{lib.name}</b>
          <small>Edited {timeAgo(lib.updatedAt)}</small>
        </span>
        {layout === "list" ? (
          <span className="ws-card-stats">
            <small>{lib.versions} version{lib.versions === 1 ? "" : "s"}</small>
            <small>{lib.rules} component edit{lib.rules === 1 ? "" : "s"}</small>
          </span>
        ) : null}
        {more}
      </span>
    </article>
  );
}

function NameDialog({ open, title, initial, cta, onClose, onSubmit }: { open: boolean; title: string; initial: string; cta: string; onClose: () => void; onSubmit: (name: string) => void }) {
  const [name, setName] = useState(initial);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the field each time it opens
    if (open) setName(initial);
  }, [open, initial]);
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="sm" title={title}>
        <form
          className="ws-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) onSubmit(name.trim());
          }}
        >
          <input className="st-in" autoFocus aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="ws-form-actions">
            <button type="button" className="st-btn st-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="st-btn st-btn-primary" disabled={!name.trim()}>
              {cta}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDelete({ lib, onClose, onConfirm }: { lib: LibrarySummary | null; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={!!lib} onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="sm" title={`Delete “${lib?.name ?? ""}”?`} description="This removes the library and all its versions from disk. It can't be undone.">
        <div className="ws-form-actions">
          <button type="button" className="st-btn st-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="st-btn st-btn-danger" onClick={onConfirm}>
            Delete library
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Empty({ onNew }: { onNew: () => void }) {
  return (
    <div className="ws-empty">
      <span className="ws-empty-art">
        <LibraryCover system={DEFAULT_SYSTEM} />
      </span>
      <h2>Build your first library</h2>
      <p>A library is your own design system: colours, type, components and motion, ready for your pages and your AI agents. Setup takes about a minute.</p>
      <button type="button" className="st-btn st-btn-primary st-btn-lg" onClick={onNew}>
        <Icon name="plus" /> New library
      </button>
    </div>
  );
}

function WorkspaceInner() {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useChromeTheme();
  const [libs, setLibs] = useState<LibrarySummary[] | null>(null);
  const [view, setView] = useState<View>("recents");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("edited");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [renaming, setRenaming] = useState<LibrarySummary | null>(null);
  const [deleting, setDeleting] = useState<LibrarySummary | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [recent, setRecent] = useState<Record<string, number>>({});

  const refresh = useCallback(async () => {
    try {
      setLibs(await listLibraries());
      setRecent(recentMap());
    } catch (e) {
      setLibs([]);
      toast({ title: "Couldn't load your libraries", description: (e as Error).message, variant: "danger" });
    }
  }, [toast]);

  useEffect(() => {
    void (async () => {
      const migrated = await migrateLegacyDraft();
      if (migrated) toast({ title: "Your earlier draft is now a library", description: "Find it below; it opens like any other.", variant: "info" });
      await refresh();
    })();
  }, [refresh, toast]);

  const open = (id: string) => router.push(editorPath(id));
  const newLib = (from?: string) => router.push(from ? `/studio/new?from=${from}` : "/studio/new");

  const shown = useMemo(() => {
    let list = (libs ?? []).filter((l) => !q || `${l.name} ${l.description ?? ""} ${l.tags?.join(" ") ?? ""}`.toLowerCase().includes(q.toLowerCase()));
    if (view === "recents") list = [...list].sort((a, b) => Math.max(recent[b.id] ?? 0, Date.parse(b.updatedAt)) - Math.max(recent[a.id] ?? 0, Date.parse(a.updatedAt))).slice(0, 12);
    else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "opened") list = [...list].sort((a, b) => (recent[b.id] ?? 0) - (recent[a.id] ?? 0));
    else list = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return list;
  }, [libs, q, view, sort, recent]);

  const actions = (l: LibrarySummary): Parameters<typeof Menu>[0]["items"] => [
    { label: "Open", icon: "arrow-up-right", onSelect: () => open(l.id) },
    { label: "Open in new tab", icon: "external", onSelect: () => window.open(editorPath(l.id), "_blank") },
    { type: "separator" },
    { label: "Rename…", icon: "edit", onSelect: () => setRenaming(l) },
    {
      label: "Duplicate",
      icon: "copy",
      onSelect: async () => {
        await duplicateLibrary(l.id);
        toast({ title: `Duplicated “${l.name}”`, variant: "success" });
        void refresh();
      },
    },
    { label: "Download as JSON", icon: "download", onSelect: async () => downloadJson(l.system ?? (await getLibrary(l.id))) },
    { type: "separator" },
    { label: "Delete…", icon: "trash", danger: true, onSelect: () => setDeleting(l) },
  ];

  const title = view === "recents" ? "Recents" : view === "all" ? "All libraries" : "Starter looks";
  const counts = { recents: libs?.length ?? 0, all: libs?.length ?? 0, starters: STARTERS.length };

  return (
    <div className="ws-shell">
      <Sidebar view={view} setView={setView} counts={counts} mode={mode} setMode={setMode} />
      <main className="ws-main">
        <header className="ws-top">
          <label className="ws-search">
            <Icon name="search" />
            <input placeholder={view === "starters" ? "Search styles" : "Search libraries"} aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="ws-top-actions">
            <button type="button" className="st-btn st-btn-ghost" onClick={() => file.current?.click()}>
              <Icon name="upload" /> Import
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const id = await importLibrary(f);
                  toast({ title: "Library imported", variant: "success" });
                  open(id);
                } catch (err) {
                  toast({ title: "Import failed", description: (err as Error).message, variant: "danger" });
                }
              }}
            />
            <button type="button" className="st-btn st-btn-primary" onClick={() => newLib()}>
              <Icon name="plus" /> New library
            </button>
          </div>
        </header>

        <div className="ws-head">
          <h1>{title}</h1>
          {view !== "starters" && libs?.length ? (
            <div className="ws-view-opts">
              {view === "all" ? (
                <Pick aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="ws-sort" align="end">
                  <option value="edited">Last edited</option>
                  <option value="opened">Last opened</option>
                  <option value="name">Name</option>
                </Pick>
              ) : null}
              <div className="st-seg st-seg-icons" role="radiogroup" aria-label="Layout">
                <button type="button" role="radio" aria-checked={layout === "grid"} aria-label="Grid" data-active={layout === "grid" ? "" : undefined} onClick={() => setLayout("grid")}>
                  <Icon name="grid" />
                </button>
                <button type="button" role="radio" aria-checked={layout === "list"} aria-label="List" data-active={layout === "list" ? "" : undefined} onClick={() => setLayout("list")}>
                  <Icon name="list" />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {view === "starters" ? (
          <>
            <p className="ws-lead">Complete looks to start from. Pick one and the setup wizard opens with it selected.</p>
            <div className="ws-grid">
              {STARTERS.filter((s) => !q || `${s.meta.name} ${s.meta.description}`.toLowerCase().includes(q.toLowerCase())).map((s) => (
                <article key={s.meta.id} className="ws-card" data-layout="grid">
                  <button type="button" className="ws-card-hit" onClick={() => newLib(s.meta.id)} aria-label={`Start a library from ${s.meta.name}`} />
                  <span className="ws-card-cover">
                    <LibraryCover system={s} />
                  </span>
                  <span className="ws-card-meta">
                    <span className="ws-card-icon">
                      <Icon name="palette" />
                    </span>
                    <span className="ws-card-text">
                      <b>{s.meta.name}</b>
                      <small className="ws-clamp">{s.meta.description}</small>
                    </span>
                  </span>
                </article>
              ))}
            </div>
          </>
        ) : libs === null ? (
          <div className="ws-grid" aria-busy>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i} className="ws-skeleton" />
            ))}
          </div>
        ) : !libs.length ? (
          <Empty onNew={() => newLib()} />
        ) : !shown.length ? (
          <p className="ws-lead">No library matches “{q}”.</p>
        ) : (
          <div className={layout === "grid" ? "ws-grid" : "ws-list"}>
            {view !== "recents" || layout === "list" ? null : (
              <button type="button" className="ws-card ws-new" onClick={() => newLib()}>
                <span className="ws-new-plus">
                  <Icon name="plus" />
                </span>
                <b>New library</b>
                <small>Guided setup · about a minute</small>
              </button>
            )}
            {shown.map((l) => (
              <LibraryCard key={l.id} lib={l} layout={layout} onOpen={() => open(l.id)} actions={actions(l)} />
            ))}
          </div>
        )}
      </main>

      <NameDialog
        open={!!renaming}
        title="Rename library"
        initial={renaming?.name ?? ""}
        cta="Rename"
        onClose={() => setRenaming(null)}
        onSubmit={async (name) => {
          if (!renaming) return;
          await renameLibrary(renaming.id, name);
          setRenaming(null);
          void refresh();
        }}
      />
      <ConfirmDelete
        lib={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteLibrary(deleting.id);
          toast({ title: `Deleted “${deleting.name}”`, variant: "info" });
          setDeleting(null);
          void refresh();
        }}
      />
    </div>
  );
}

export function Workspace() {
  return (
    <Toaster>
      <WorkspaceInner />
    </Toaster>
  );
}

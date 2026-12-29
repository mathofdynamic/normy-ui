"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CommandPalette, Dialog, DialogContent, Toaster, Tooltip, useCommandShortcut, useToast, type CommandItem } from "@/components/normy";
import { Icon, type IconName } from "@/components/normy/icon";
import { PREVIEW_PAGES } from "@/components/preview/pages";
import { COMPONENTS } from "@/engine/components";
import { applyMode, applySystem, LS_CSS, LS_SYSTEM } from "@/engine/runtime/apply";
import { broadcast } from "@/engine/runtime/channel";
import { compile } from "@/engine/compile";
import { parseSystem } from "@/engine/system";
import { READY_STYLES as STARTERS } from "@/engine/systems";
import { STUDIO_SYSTEM } from "@/engine/systems/studio";
import { STATES, type DesignSystem, type StateName } from "@/engine/types";
import { Canvas } from "./canvas";
import { initialMode, readUiPrefs, writeUiPrefs } from "./chrome";
import { describeScope, EditPanel, STATE_LABEL } from "./edit-panel";
import { ExportPanel, HistoryPanel, saveCurrent, VersionsPanel } from "./panels";
import { GuidePanel } from "./guide-panel";
import { CATS, COMPONENTS_PATH } from "@/components/preview/component-list";
import { autosaveLibrary, downloadJson, getLibrary, restyleFrom, touchRecent } from "./libraries";
import { Menu, Pick, type MenuEntry } from "./menu";
import { StylePanel } from "./style-panel";
import { MotionPanel } from "./motion-panel";
import { MOTION_PATH, MOTION_TABS } from "@/components/preview/motion-list";
import { DEVICES, useStudio, type Device, type Panel, type StudioDialog } from "./store";
import { Logo } from "./workspace";

const libUiKey = (id: string) => `normy:lib-ui:${id}`;
const draftKey = (id: string) => `normy:draft:${id}`;

/* ---------------- loading + autosave ---------------- */

type LoadState = "loading" | "ready" | "missing";

/** Open library `id`: load it from disk (or a newer unsynced browser copy), then autosave every change. */
function useLibrary(id: string): LoadState {
  const [state, setState] = useState<LoadState>("loading");
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let unsub = () => {};
    const bc = broadcast();
    void (async () => {
      let sys: DesignSystem;
      try {
        sys = await getLibrary(id);
      } catch {
        if (alive) setState("missing");
        return;
      }
      // A copy that never reached the disk (server was down) wins if it is newer.
      let pending = false;
      try {
        const raw = localStorage.getItem(draftKey(id));
        if (raw) {
          const d = parseSystem(JSON.parse(raw));
          if (d.meta.id === id && d.meta.updatedAt > sys.meta.updatedAt) {
            sys = d;
            pending = true;
          } else localStorage.removeItem(draftKey(id));
        }
      } catch {
        /* ignore corrupt copies */
      }
      if (!alive) return;
      const ui = (() => {
        try {
          return JSON.parse(localStorage.getItem(libUiKey(id)) ?? "{}") as { page?: string };
        } catch {
          return {};
        }
      })();
      const page = ui.page ?? "/preview/saas";
      const inComp = page.startsWith(COMPONENTS_PATH);
      const inMotion = page.startsWith(MOTION_PATH);
      useStudio.getState().load(sys, id);
      useStudio.setState({
        page,
        lastPage: inComp || inMotion ? "/preview/saas" : page,
        lastComponentPage: inComp ? page : COMPONENTS_PATH,
        lastMotionPage: inMotion ? page : `${MOTION_PATH}/entrance`,
        scope: {},
        picked: null,
        inspect: false,
        compare: false,
        force: [],
        dialog: null,
        instances: [],
        saveState: pending ? "offline" : "saved",
        panel: inMotion ? "motion" : "style",
      });
      touchRecent(id);
      setState("ready");

      const publish = (s: DesignSystem) => {
        try {
          localStorage.setItem(LS_SYSTEM, JSON.stringify(s));
          localStorage.setItem(LS_CSS, compile(s, COMPONENTS).css);
        } catch {
          /* quota */
        }
      };
      publish(sys);
      const flush = async () => {
        const s = useStudio.getState().system;
        publish(s);
        useStudio.setState({ saveState: "saving" });
        try {
          await autosaveLibrary(s);
          localStorage.removeItem(draftKey(id));
          if (useStudio.getState().system === s) useStudio.setState({ saveState: "saved" });
        } catch {
          try {
            localStorage.setItem(draftKey(id), JSON.stringify(s));
          } catch {
            /* quota */
          }
          useStudio.setState({ saveState: "offline" });
        }
      };
      if (pending) void flush();
      unsub = useStudio.subscribe((s, prev) => {
        if (s.page !== prev.page) {
          try {
            localStorage.setItem(libUiKey(id), JSON.stringify({ page: s.page }));
          } catch {
            /* ignore */
          }
        }
        if (s.system === prev.system) return;
        bc?.postMessage({ type: "system", system: s.system });
        if (s.saveState !== "saving") useStudio.setState({ saveState: "saving" });
        if (timer) clearTimeout(timer);
        timer = setTimeout(flush, 700);
      });
    })();
    return () => {
      alive = false;
      unsub();
      if (timer) {
        clearTimeout(timer);
        // Leaving with a pending change: save it now.
        void autosaveLibrary(useStudio.getState().system).catch(() => {});
      }
    };
  }, [id]);
  return state;
}

/* ---------------- UI preferences (size + panel widths) ---------------- */

export type UiSize = "compact" | "default" | "large";
const UI_PX: Record<UiSize, number> = { compact: 13, default: 14, large: 16 };

function useUiPrefs() {
  const [size, setSize] = useState<UiSize>("default");
  const [width, setWidth] = useState(340);
  useEffect(() => {
    const p = readUiPrefs();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore persisted prefs on mount
    if (p.size === "compact" || p.size === "default" || p.size === "large") setSize(p.size);
    if (p.width) setWidth(p.width);
    if (p.navOpen === false || window.innerWidth < 820) useStudio.setState({ navOpen: false });
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = `${UI_PX[size]}px`;
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [size]);
  return {
    size,
    setSize: (s: UiSize) => {
      setSize(s);
      writeUiPrefs({ size: s });
    },
    width,
    setWidth: (w: number) => {
      setWidth(w);
      writeUiPrefs({ width: w });
    },
  };
}

/* ---------------- top bar ---------------- */

function SaveBadge() {
  const saveState = useStudio((s) => s.saveState);
  const label = saveState === "saving" ? "Saving…" : saveState === "offline" ? "Not saved: server unreachable" : saveState === "error" ? "Save failed" : "Saved";
  return (
    <span className="st-status" data-state={saveState} aria-live="polite">
      {label}
    </span>
  );
}

function MainMenu({ onPalette, onHelp, ui }: { onPalette: () => void; onHelp: () => void; ui: ReturnType<typeof useUiPrefs> }) {
  const router = useRouter();
  const toast = useToast();
  const speed = useStudio((s) => s.speed);
  const motionOff = useStudio((s) => s.motionOff);
  const force = useStudio((s) => s.force);
  const navOpen = useStudio((s) => s.navOpen);
  const panelOpen = useStudio((s) => s.panelOpen);
  const st = useStudio.getState();
  const items: MenuEntry[] = [
    { label: "Back to libraries", icon: "arrow-left", onSelect: () => router.push("/studio") },
    { label: "New library…", icon: "plus", onSelect: () => router.push("/studio/new") },
    { type: "separator" },
    {
      label: "Save version",
      icon: "bookmark",
      shortcut: "Ctrl S",
      onSelect: async () => {
        try {
          await saveCurrent();
          toast({ title: "Version saved", variant: "success" });
        } catch (e) {
          toast({ title: "Save failed", description: (e as Error).message, variant: "danger" });
        }
      },
    },
    { label: "Versions & compare…", icon: "git-branch", onSelect: () => st.set({ dialog: "versions" }) },
    { label: "History…", icon: "clock", onSelect: () => st.set({ dialog: "history" }) },
    { label: "Export…", icon: "upload", onSelect: () => st.set({ dialog: "export" }) },
    { label: "Download JSON", icon: "download", onSelect: () => downloadJson(useStudio.getState().system) },
    { type: "separator" },
    {
      type: "sub",
      label: "View",
      icon: "eye",
      items: [
        { label: "Navigator (left)", checked: navOpen, onSelect: () => (st.set({ navOpen: !navOpen }), writeUiPrefs({ navOpen: !navOpen })) },
        { label: "Properties (right)", checked: panelOpen, onSelect: () => st.set({ panelOpen: !panelOpen }) },
        { type: "separator" },
        { type: "label", label: "Interface size" },
        ...(["compact", "default", "large"] as UiSize[]).map((s) => ({ label: s === "compact" ? "Small" : s === "default" ? "Medium" : "Large", checked: ui.size === s, onSelect: () => ui.setSize(s) })),
      ],
    },
    {
      type: "sub",
      label: "Preview motion",
      icon: "play",
      items: [
        { label: "Replay animations", icon: "refresh", onSelect: () => window.dispatchEvent(new Event("studio:replay")) },
        { type: "separator" },
        ...[0.25, 0.5, 1, 2].map((v) => ({ label: `Speed ${v}×`, checked: speed === v && !motionOff, onSelect: () => st.set({ speed: v, motionOff: false }) })),
        { label: "Pause all motion", checked: motionOff, onSelect: () => st.set({ motionOff: !motionOff }) },
      ],
    },
    {
      type: "sub",
      label: "Freeze state",
      icon: "lock",
      items: [
        ...STATES.slice(0, 6).map((s) => ({ label: STATE_LABEL[s], checked: force.includes(s), onSelect: () => st.set({ force: force.includes(s) ? force.filter((x) => x !== s) : [...force, s as StateName] }) })),
        ...(force.length ? [{ type: "separator" as const }, { label: "Clear frozen states", onSelect: () => st.set({ force: [] }) }] : []),
      ],
    },
    { type: "separator" },
    { label: "All commands…", icon: "command", shortcut: "Ctrl K", onSelect: onPalette },
    { label: "Quick tour", icon: "help", onSelect: onHelp },
  ];
  return (
    <Menu
      items={items}
      trigger={
        <button type="button" className="st-menu-btn" aria-label="Main menu">
          <Logo size={20} />
          <Icon name="chevron-down" />
        </button>
      }
    />
  );
}

function TopBar({ onPalette, onHelp, ui }: { onPalette: () => void; onHelp: () => void; ui: ReturnType<typeof useUiPrefs> }) {
  const system = useStudio((s) => s.system);
  const past = useStudio((s) => s.past);
  const future = useStudio((s) => s.future);
  const device = useStudio((s) => s.device);
  const mode = useStudio((s) => s.mode);
  const page = useStudio((s) => s.page);
  const compare = useStudio((s) => s.compare);
  const navOpen = useStudio((s) => s.navOpen);
  const st = useStudio.getState();

  return (
    <header className="st-top">
      <div className="st-top-left">
        <MainMenu onPalette={onPalette} onHelp={onHelp} ui={ui} />
        <Tooltip content={navOpen ? "Hide navigator" : "Show navigator"}>
          <button
            type="button"
            className="st-icon"
            aria-label={navOpen ? "Hide navigator" : "Show navigator"}
            aria-pressed={navOpen}
            onClick={() => {
              st.set({ navOpen: !navOpen });
              writeUiPrefs({ navOpen: !navOpen });
            }}
          >
            <Icon name="layout" />
          </button>
        </Tooltip>
        <span className="st-crumb">
          <NextLink href="/studio">Libraries</NextLink>
          <span aria-hidden>/</span>
        </span>
        <div className="st-title">
          <input className="st-name" aria-label="Library name" value={system.meta.name} onChange={(e) => st.commit({ ...system, meta: { ...system.meta, name: e.target.value } }, "rename", true)} />
          <SaveBadge />
        </div>
      </div>

      <div className="st-top-center">
        <Pick aria-label="Device" value={device} onChange={(e) => st.set({ device: e.target.value as Device })} className="st-in st-pick-quiet" icon={device === "mobile" ? "phone" : device === "fit" ? "layout" : "cpu"} align="center">
          {(Object.keys(DEVICES) as Device[]).map((d) => (
            <option key={d} value={d}>
              {DEVICES[d].label}
            </option>
          ))}
        </Pick>
      </div>

      <div className="st-top-right">
        <Tooltip content="Undo" shortcut="Ctrl Z">
          <button type="button" className="st-icon" aria-label="Undo" onClick={st.undo} disabled={!past.length}>
            <Icon name="arrow-left" />
          </button>
        </Tooltip>
        <Tooltip content="Redo" shortcut="Ctrl ⇧ Z">
          <button type="button" className="st-icon" aria-label="Redo" onClick={st.redo} disabled={!future.length}>
            <Icon name="arrow-right" />
          </button>
        </Tooltip>
        <Tooltip content="Before / after: last version vs. now">
          <button type="button" className="st-icon" aria-label="Compare" aria-pressed={compare} data-active={compare ? "" : undefined} onClick={() => st.set({ compare: !compare })}>
            <Icon name="git-branch" />
          </button>
        </Tooltip>
        <Tooltip content={mode === "dark" ? "Light theme (Studio and page)" : "Dark theme (Studio and page)"}>
          <button type="button" className="st-icon" aria-label="Toggle light / dark" onClick={() => st.set({ mode: mode === "dark" ? "light" : "dark" })}>
            <Icon name={mode === "dark" ? "moon" : "sun"} />
          </button>
        </Tooltip>
        <Tooltip content="Open this page in a new tab">
          <button type="button" className="st-icon" aria-label="Open page in new tab" onClick={() => window.open(page, "_blank")}>
            <Icon name="play" />
          </button>
        </Tooltip>
        <button type="button" className="st-btn st-btn-primary st-btn-sm" onClick={() => st.set({ dialog: "export" })}>
          Export
        </button>
      </div>
    </header>
  );
}

/* ---------------- left: navigator ---------------- */

type View = "pages" | "components" | "motion";
const viewOf = (page: string): View => (page.startsWith(COMPONENTS_PATH) ? "components" : page.startsWith(MOTION_PATH) ? "motion" : "pages");
const MOTION_ICONS: Record<string, IconName> = { entrance: "arrow-up", "open-close": "layers", interactive: "cursor", loops: "refresh" };

function NavRow({ icon, label, active, onClick, count }: { icon?: IconName; label: string; active: boolean; onClick: () => void; count?: number }) {
  return (
    <button type="button" className="st-nav-row" data-active={active ? "" : undefined} aria-current={active ? "page" : undefined} onClick={onClick}>
      {icon ? <Icon name={icon} /> : <span className="st-nav-dot" />}
      <span className="st-nav-label">{label}</span>
      {count ? <small className="st-nav-count">{count}</small> : null}
    </button>
  );
}

function Navigator() {
  const page = useStudio((s) => s.page);
  const set = useStudio((s) => s.set);
  const rules = useStudio((s) => s.system.rules);
  const [q, setQ] = useState("");
  const view = viewOf(page);
  const go = (p: string) => set({ page: p, instances: [] });
  const switchTo = (v: View) => {
    if (v === view) return;
    const st = useStudio.getState();
    if (v === "pages") go(st.lastPage);
    else if (v === "components") go(st.lastComponentPage);
    else set({ page: st.lastMotionPage, instances: [], panel: "motion", panelOpen: true });
  };
  const edits = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of rules) if (r.scope.component) m[r.scope.component] = (m[r.scope.component] ?? 0) + 1;
    return m;
  }, [rules]);
  const comps = COMPONENTS.filter((c) => !q || `${c.label} ${c.type}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <aside className="st-nav" aria-label="Navigator">
      <div className="st-nav-head">
        <div className="st-ptabs" role="tablist" aria-label="Canvas view">
          {(["pages", "components", "motion"] as View[]).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} data-active={view === v ? "" : undefined} onClick={() => switchTo(v)}>
              {v === "pages" ? "Pages" : v === "components" ? "Components" : "Motion"}
            </button>
          ))}
        </div>
      </div>
      <div className="st-nav-scroll">
        {view === "pages"
          ? (["Sites", "Landing", "Dashboard", "Labs"] as const).map((g) => (
              <section key={g} className="st-nav-group">
                <h4>{g === "Labs" ? "Tools" : g === "Landing" ? "Website" : g === "Sites" ? "Sample sites" : "App"}</h4>
                {PREVIEW_PAGES.filter((p) => p.group === g).flatMap((p) => {
                  const rows = [<NavRow key={p.path} icon={p.icon} label={p.title} active={page === p.path} onClick={() => go(p.path)} />];
                  // Sample sites also come in Persian (right to left).
                  if (g === "Sites") rows.push(<NavRow key={`${p.path}-fa`} icon={p.icon} label={`${p.title} · فارسی`} active={page === `${p.path}?lang=fa`} onClick={() => go(`${p.path}?lang=fa`)} />);
                  return rows;
                })}
              </section>
            ))
          : null}
        {view === "components" ? (
          <>
            <label className="st-nav-search">
              <Icon name="search" />
              <input placeholder="Find a component" aria-label="Find a component" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <section className="st-nav-group">
              <NavRow icon="grid" label="All components" active={page === COMPONENTS_PATH} onClick={() => go(COMPONENTS_PATH)} />
            </section>
            {CATS.map((g) => {
              const items = comps.filter((c) => c.category === g.id);
              if (!items.length) return null;
              return (
                <section key={g.id} className="st-nav-group">
                  <h4>{g.label}</h4>
                  {items.map((c) => (
                    <NavRow key={c.type} label={c.label} active={page === `${COMPONENTS_PATH}/${c.type}`} onClick={() => go(`${COMPONENTS_PATH}/${c.type}`)} count={edits[c.type]} />
                  ))}
                </section>
              );
            })}
            {!comps.length ? <p className="st-empty">No component matches “{q}”.</p> : null}
          </>
        ) : null}
        {view === "motion" ? (
          <section className="st-nav-group">
            <h4>Kinds of motion</h4>
            {MOTION_TABS.map((t) => (
              <NavRow key={t.id} icon={MOTION_ICONS[t.id] ?? "zap"} label={t.label} active={page.startsWith(`${MOTION_PATH}/${t.id}`)} onClick={() => set({ page: `${MOTION_PATH}/${t.id}`, instances: [], panel: "motion", panelOpen: true })} />
            ))}
          </section>
        ) : null}
      </div>
      <div className="st-nav-foot">
        <span className="st-nav-foot-dot" />
        {COMPONENTS.length} components · {PREVIEW_PAGES.length} pages
      </div>
    </aside>
  );
}

/* ---------------- right: properties ---------------- */

const TABS: Array<{ id: Panel; label: string; hint: string }> = [
  { id: "style", label: "Style", hint: "Colours, type, corners, depth, motion feel" },
  { id: "edit", label: "Edit", hint: "Click anything on the page and change it" },
  { id: "motion", label: "Motion", hint: "Entrance, open & close, hover and press, loops" },
  { id: "guide", label: "Guide", hint: "The rules your AI agents follow" },
];

function Properties({ width, setWidth }: { width: number; setWidth: (w: number) => void }) {
  const panel = useStudio((s) => s.panel);
  const open = useStudio((s) => s.panelOpen);
  const set = useStudio((s) => s.set);
  const scope = useStudio((s) => s.scope);
  const ref = useRef<HTMLElement>(null);
  const onDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const start = ref.current?.getBoundingClientRect().width ?? width;
    document.body.dataset.resizing = "";
    const move = (ev: PointerEvent) => setWidth(Math.round(Math.min(Math.max(280, start - (ev.clientX - startX)), Math.min(680, window.innerWidth * 0.55))));
    const up = () => {
      delete document.body.dataset.resizing;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  if (!open) return null;
  return (
    <aside className="st-panel" ref={ref} style={{ width }} aria-label="Properties">
      <div
        className="st-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize properties panel"
        aria-valuenow={width}
        tabIndex={0}
        onPointerDown={onDown}
        onDoubleClick={() => setWidth(340)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setWidth(Math.min(680, width + 24));
          if (e.key === "ArrowRight") setWidth(Math.max(280, width - 24));
        }}
      />
      <div className="st-panel-head">
        <div className="st-ptabs" role="tablist" aria-label="Properties">
          {TABS.map((t) => (
            <Tooltip key={t.id} content={t.hint} side="bottom">
              <button
                type="button"
                role="tab"
                aria-selected={panel === t.id}
                data-active={panel === t.id ? "" : undefined}
                onClick={() => {
                  set({ panel: t.id });
                  // The Motion tab works with its live pages on the canvas.
                  if (t.id === "motion" && !useStudio.getState().page.startsWith(MOTION_PATH)) set({ page: useStudio.getState().lastMotionPage, instances: [] });
                }}
              >
                {t.label}
                {t.id === "edit" && scope.component ? <i className="st-tab-dot" /> : null}
              </button>
            </Tooltip>
          ))}
        </div>
        <Tooltip content="Hide panel">
          <button type="button" className="st-icon st-icon-sm" aria-label="Hide properties panel" onClick={() => set({ panelOpen: false })}>
            <Icon name="x" />
          </button>
        </Tooltip>
      </div>
      <div className="st-panel-scroll" key={panel} role="tabpanel">
        {panel === "style" ? <StylePanel /> : panel === "edit" ? <EditPanel /> : panel === "motion" ? <MotionPanel /> : <GuidePanel />}
      </div>
    </aside>
  );
}

/* ---------------- canvas dock ---------------- */

function CanvasDock() {
  const inspect = useStudio((s) => s.inspect);
  const scope = useStudio((s) => s.scope);
  const panelOpen = useStudio((s) => s.panelOpen);
  const set = useStudio((s) => s.set);
  return (
    <div className="st-dock" role="toolbar" aria-label="Canvas tools">
      <Tooltip content="Select elements to edit" shortcut="I">
        <button type="button" className="st-dock-btn" data-active={inspect ? "" : undefined} aria-pressed={inspect} aria-label="Select" onClick={() => set({ inspect: !inspect, ...(inspect ? {} : { panel: "edit", panelOpen: true }) })}>
          <Icon name="cursor" />
        </button>
      </Tooltip>
      <Tooltip content="Use the page normally" shortcut="Esc">
        <button type="button" className="st-dock-btn" data-active={!inspect ? "" : undefined} aria-pressed={!inspect} aria-label="Interact" onClick={() => set({ inspect: false })}>
          <Icon name="eye" />
        </button>
      </Tooltip>
      <span className="st-dock-sep" />
      <Tooltip content="Replay entrance animations">
        <button type="button" className="st-dock-btn" aria-label="Replay" onClick={() => window.dispatchEvent(new Event("studio:replay"))}>
          <Icon name="refresh" />
        </button>
      </Tooltip>
      {!panelOpen ? (
        <Tooltip content="Show properties">
          <button type="button" className="st-dock-btn" aria-label="Show properties" onClick={() => set({ panelOpen: true })}>
            <Icon name="sliders" />
          </button>
        </Tooltip>
      ) : null}
      {scope.component ? (
        <>
          <span className="st-dock-sep" />
          <span className="st-dock-chip" title="Currently editing">
            {describeScope(scope)}
          </span>
        </>
      ) : null}
    </div>
  );
}

/* ---------------- dialogs ---------------- */

const DIALOGS: Record<Exclude<StudioDialog, null>, { title: string; description: string }> = {
  export: { title: "Export", description: "Hand your library to your AI agents with the Agent Kit, or take the raw formats." },
  versions: { title: "Versions", description: "Your work saves automatically. Versions are snapshots you can compare and return to." },
  history: { title: "History", description: "Every change in this session. Click one to go back to just before it." },
};

function StudioDialogs() {
  const dialog = useStudio((s) => s.dialog);
  const set = useStudio((s) => s.set);
  const d = dialog ? DIALOGS[dialog] : null;
  return (
    <Dialog open={!!dialog} onOpenChange={(o) => !o && set({ dialog: null })}>
      {d ? (
        <DialogContent size="lg" title={d.title} description={d.description}>
          <div className="st-dialog-body st-legacy">{dialog === "export" ? <ExportPanel /> : dialog === "versions" ? <VersionsPanel /> : <HistoryPanel />}</div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function Tour({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const steps: Array<{ icon: IconName; title: string; text: string }> = [
    { icon: "layers", title: "Navigate on the left", text: "Switch between real Pages, every Component on its own, and the kinds of Motion." },
    { icon: "cursor", title: "Click to edit", text: "Press I (or the arrow in the bottom toolbar), then click anything on the page to change just that." },
    { icon: "sliders", title: "Properties on the right", text: "Style sets the whole look. Edit tunes what you clicked. Motion sets entrance, hover and loops." },
    { icon: "upload", title: "Saved as you go", text: "Every change saves itself. Save a version (Ctrl S) to keep a snapshot, and Export when you're ready." },
  ];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent size="md" title="Your library is ready" description="Four things worth knowing:">
        <ol className="st-tour">
          {steps.map((s) => (
            <li key={s.title}>
              <span className="st-tour-icon">
                <Icon name={s.icon} />
              </span>
              <span>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </span>
            </li>
          ))}
        </ol>
        <div className="ws-form-actions">
          <button type="button" className="st-btn st-btn-primary" onClick={() => setOpen(false)}>
            Start designing
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- keyboard + palette ---------------- */

function Shortcuts({ openPalette }: { openPalette: () => void }) {
  const toast = useToast();
  useCommandShortcut(openPalette);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest("input, textarea, select, [contenteditable]");
      const st = useStudio.getState();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z" && !typing) {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
      } else if (mod && e.key.toLowerCase() === "y" && !typing) {
        e.preventDefault();
        st.redo();
      } else if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrent().then(
          () => toast({ title: "Version saved", variant: "success" }),
          (err) => toast({ title: "Save failed", description: (err as Error).message, variant: "danger" }),
        );
      } else if (mod && e.key === "\\") {
        e.preventDefault();
        st.set({ navOpen: !st.navOpen, panelOpen: !st.navOpen });
      } else if (!typing && !mod && e.key.toLowerCase() === "i") st.set({ inspect: !st.inspect, ...(st.inspect ? {} : { panel: "edit" as const, panelOpen: true }) });
      else if (e.key === "Escape" && st.inspect) st.set({ inspect: false });
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [toast]);
  return null;
}

function Palette({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const router = useRouter();
  const items = useMemo<CommandItem[]>(() => {
    const st = () => useStudio.getState();
    const go = (panel: Panel) => st().set({ panel, panelOpen: true });
    return [
      { id: "save", group: "Library", label: "Save version", icon: "bookmark", shortcut: ["Ctrl", "S"], onSelect: () => void saveCurrent() },
      { id: "versions", group: "Library", label: "Versions & compare…", icon: "git-branch", onSelect: () => st().set({ dialog: "versions" }) },
      { id: "export", group: "Library", label: "Export / Agent Kit…", icon: "upload", onSelect: () => st().set({ dialog: "export" }) },
      { id: "history", group: "Library", label: "History…", icon: "clock", onSelect: () => st().set({ dialog: "history" }) },
      { id: "libraries", group: "Library", label: "Back to libraries", icon: "arrow-left", onSelect: () => router.push("/studio") },
      { id: "undo", group: "Library", label: "Undo", icon: "arrow-left", onSelect: () => st().undo() },
      { id: "redo", group: "Library", label: "Redo", icon: "arrow-right", onSelect: () => st().redo() },
      { id: "style", group: "Panel", label: "Style: colours, fonts, corners…", icon: "palette", onSelect: () => go("style") },
      { id: "edit", group: "Panel", label: "Edit components", icon: "cursor", onSelect: () => go("edit") },
      { id: "motion", group: "Panel", label: "Motion: entrance, open & close, hover, loops", icon: "zap", onSelect: () => st().set({ panel: "motion", panelOpen: true, page: st().lastMotionPage, instances: [] }) },
      { id: "guide", group: "Panel", label: "Guide: rules for AI agents", icon: "wand", onSelect: () => go("guide") },
      { id: "advanced", group: "Panel", label: "Advanced inspector (full cascade)", icon: "sliders", onSelect: () => st().set({ panel: "edit", panelOpen: true, advanced: true }) },
      { id: "copy", group: "Library", label: "Copy styles from current selection", icon: "copy", onSelect: () => st().copyScope() },
      { id: "paste", group: "Library", label: "Paste styles into current selection", icon: "download", onSelect: () => st().pasteScope() },
      { id: "reset", group: "Library", label: "Reset current selection", icon: "refresh", onSelect: () => st().resetScope() },
      ...STARTERS.map((s) => ({ id: `start-${s.meta.id}`, group: "Restyle from", label: s.meta.name, hint: s.meta.tags?.join(" · "), icon: "palette" as const, onSelect: () => st().commit(restyleFrom(st().system, s), `restyle from ${s.meta.name}`) })),
      ...COMPONENTS.map((c) => ({ id: `c-${c.type}`, group: "Component", label: c.label, hint: c.category, icon: "box" as const, keywords: [c.type], onSelect: () => st().set({ page: `${COMPONENTS_PATH}/${c.type}`, instances: [] }) })),
      ...PREVIEW_PAGES.map((p) => ({ id: `p-${p.path}`, group: "Page", label: p.title, hint: p.group, icon: p.icon, onSelect: () => st().set({ page: p.path, instances: [] }) })),
      { id: "inspect", group: "Canvas", label: "Toggle select mode", icon: "cursor", shortcut: ["I"], onSelect: () => st().set({ inspect: !st().inspect }) },
      { id: "compare", group: "Canvas", label: "Toggle before / after", icon: "git-branch", onSelect: () => st().set({ compare: !st().compare }) },
      { id: "dark", group: "Canvas", label: "Toggle light / dark", icon: "moon", onSelect: () => st().set({ mode: st().mode === "dark" ? "light" : "dark" }) },
      { id: "panels", group: "Canvas", label: "Toggle both side panels", icon: "layout", shortcut: ["Ctrl", "\\"], onSelect: () => st().set({ navOpen: !st().navOpen, panelOpen: !st().navOpen }) },
      ...(Object.keys(DEVICES) as Device[]).map((d) => ({ id: `d-${d}`, group: "Canvas", label: `Device: ${DEVICES[d].label}`, icon: "layout" as const, onSelect: () => st().set({ device: d }) })),
      { id: "replay", group: "Canvas", label: "Replay animations", icon: "play", onSelect: () => window.dispatchEvent(new Event("studio:replay")) },
    ];
  }, [router]);
  return <CommandPalette open={open} onOpenChange={setOpen} items={items} placeholder="Search actions, components, pages…" label="Studio commands" />;
}

/* ---------------- shell ---------------- */

function Missing({ id }: { id: string }) {
  return (
    <div className="st-missing">
      <Logo size={32} />
      <h1>No library called “{id}”</h1>
      <p>It may have been deleted or renamed on disk.</p>
      <NextLink href="/studio" className="st-btn st-btn-primary">
        Back to libraries
      </NextLink>
    </div>
  );
}

function StudioInner({ id }: { id: string }) {
  const [palette, setPalette] = useState(false);
  const [tour, setTour] = useState(false);
  const ui = useUiPrefs();
  const state = useLibrary(id);
  const navOpen = useStudio((s) => s.navOpen);

  // One theme for everything: the Studio's own interface and the page being designed switch together.
  useEffect(() => {
    applySystem(STUDIO_SYSTEM);
    const initial = initialMode();
    useStudio.setState({ mode: initial });
    applyMode(initial, false);
    return useStudio.subscribe((s, prev) => {
      if (s.mode === prev.mode) return;
      applyMode(s.mode, false);
      writeUiPrefs({ mode: s.mode });
    });
  }, []);

  // Fresh from the setup wizard: show the quick tour once.
  useEffect(() => {
    if (state !== "ready") return;
    // A sessionStorage flag, not a ?welcome query: rewriting the URL afterwards makes Next
    // re-request the route and reload the canvas.
    const key = `normy:welcome:${id}`;
    let fresh = false;
    try {
      fresh = sessionStorage.getItem(key) === "1";
      sessionStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- open the tour once after setup
    if (fresh) setTour(true);
  }, [state, id]);

  // Pages | Components | Motion: remember where each view was; opening one component focuses Edit on it.
  useEffect(
    () =>
      useStudio.subscribe((s, prev) => {
        if (s.page === prev.page) return;
        const inComponents = s.page.startsWith(COMPONENTS_PATH);
        const inMotion = s.page.startsWith(MOTION_PATH);
        const m = s.page.match(/^\/preview\/components\/([^/?#]+)/);
        if (m && s.scope.component !== m[1]) {
          useStudio.getState().setScope({ component: m[1] });
          useStudio.setState({ panel: "edit", panelOpen: true, advanced: false });
        }
        if (inMotion && !prev.page.startsWith(MOTION_PATH)) useStudio.setState({ panel: "motion", panelOpen: true });
        useStudio.setState(inComponents ? { lastComponentPage: s.page } : inMotion ? { lastMotionPage: s.page } : { lastPage: s.page });
      }),
    [],
  );

  if (state === "missing") return <Missing id={id} />;
  return (
    <div className="st-shell" aria-busy={state === "loading"} data-nav={navOpen ? "" : undefined}>
      <TopBar onPalette={() => setPalette(true)} onHelp={() => setTour(true)} ui={ui} />
      <div className="st-body">
        {navOpen ? <Navigator /> : null}
        <main className="st-center" aria-label="Canvas">
          {state === "ready" ? <Canvas /> : <div className="st-stage st-loading">Opening library…</div>}
          <CanvasDock />
        </main>
        <Properties width={ui.width} setWidth={ui.setWidth} />
      </div>
      <Shortcuts openPalette={() => setPalette((v) => !v)} />
      <Palette open={palette} setOpen={setPalette} />
      <StudioDialogs />
      <Tour open={tour} setOpen={setTour} />
    </div>
  );
}

export function Studio({ id }: { id: string }) {
  return (
    <Toaster>
      <StudioInner key={id} id={id} />
    </Toaster>
  );
}

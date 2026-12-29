"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Toaster, useToast } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { cloneSystem } from "@/engine/system";
import { PRESET_SOURCES, READY_STYLES } from "@/engine/systems";
import { CATEGORIES, getCategory, type SiteLang } from "@/engine/systems/categories";
import type { DesignSystem } from "@/engine/types";
import type { ToCanvas } from "@/engine/runtime/channel";
import { useChromeTheme } from "./chrome";
import { createLibrary, editorPath } from "./libraries";
import { LibraryCover } from "./system-thumb";
import {
  activeChoice,
  applyPatch,
  BRAND_CHOICES,
  BRAND_PRESETS,
  brandPatch,
  brandSwatch,
  CORNER_CHOICES,
  DENSITY_CHOICES,
  DEPTH_CHOICES,
  hexToOklch,
  MOTION_CHOICES,
  NEUTRAL_CHOICES,
  TYPE_CHOICES,
  type Choice,
} from "./theme-model";
import { Logo } from "./workspace";

/* ------------------------------------------------------------------ *
 * New library setup. A handful of big decisions, each previewed live on
 * a real page, so a new library starts most of the way there instead of
 * from a blank default. Everything stays editable in the Studio.
 * ------------------------------------------------------------------ */

const STYLES = READY_STYLES;
const styleById = (id: string) => STYLES.find((x) => x.meta.id === id);
const sourceOf = (id: string) => PRESET_SOURCES.find((x) => x.id === id);
const darkFirst = (id: string) => !!styleById(id)?.meta.tags?.includes("dark-first");

/** Recommended styles for a category first, then every other one. */
function stylesFor(category: string) {
  const rec = (getCategory(category)?.styles ?? []).map(styleById).filter((x): x is DesignSystem => !!x);
  const rest = STYLES.filter((x) => !rec.includes(x));
  return { rec, rest };
}

interface Picks {
  name: string;
  category: string;
  lang: SiteLang;
  starter: string;
  brand?: string;
  hex?: string;
  neutral?: string;
  type?: string;
  corners?: string;
  density?: string;
  depth?: string;
  motion?: string;
}

const STEPS = [
  { id: "site", label: "Website", title: "What kind of website is it?", hint: "Pick the closest kind. We'll show every style on a real sample site of that kind." },
  { id: "look", label: "Style", title: "Choose a style", hint: "Click a style to see the whole site in it. Scroll the preview, switch pages, try dark mode. Keep the one you like." },
  { id: "colour", label: "Colour", title: "Choose your colours", hint: "Your brand colour drives buttons, links, focus rings and charts, in light and dark." },
  { id: "type", label: "Type & shape", title: "Type, corners and spacing", hint: "How your text reads and how much room everything gets." },
  { id: "motion", label: "Depth & motion", title: "Depth and motion", hint: "How surfaces lift off the page, and how the interface moves." },
] as const;

function build(p: Picks): DesignSystem {
  const starter = styleById(p.starter) ?? STYLES[0];
  let s = cloneSystem(starter, {});
  const pick = (list: Choice[], id?: string) => {
    const c = id ? list.find((x) => x.id === id) : undefined;
    if (c) s = applyPatch(s, c.patch);
  };
  if (p.hex) {
    const lch = hexToOklch(p.hex);
    if (lch) s = applyPatch(s, brandPatch(lch));
  } else pick(BRAND_CHOICES, p.brand);
  pick(NEUTRAL_CHOICES, p.neutral);
  pick(TYPE_CHOICES, p.type);
  pick(CORNER_CHOICES, p.corners);
  pick(DENSITY_CHOICES, p.density);
  pick(DEPTH_CHOICES, p.depth);
  pick(MOTION_CHOICES, p.motion);
  const cat = getCategory(p.category);
  const language = p.lang === "fa" ? "Persian (fa), right-to-left. Persian digits, toman prices, Jalali dates." : "English";
  return {
    ...s,
    meta: { ...s.meta, id: "draft", name: p.name.trim() || "Untitled library", description: cat?.label, tags: cat ? [cat.id, p.lang] : [p.lang], basedOn: starter.meta.id },
    guide: { feel: "", packs: [], rules: [], lessons: "", ...(starter.guide ?? {}), product: cat?.product ?? "", language },
  };
}

/* ---------------- live preview ---------------- */

function pushTo(frame: HTMLIFrameElement | null, msgs: ToCanvas[]) {
  for (const m of msgs) frame?.contentWindow?.postMessage(m, location.origin);
}

function LivePreview({ system, page, mode }: { system: DesignSystem; page: string; mode: "light" | "dark" }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [src] = useState(page);
  const latest = useRef<ToCanvas[]>([]);
  useEffect(() => {
    latest.current = [
      { type: "system", system },
      { type: "mode", mode },
    ];
    const raf = requestAnimationFrame(() => pushTo(ref.current, latest.current));
    return () => cancelAnimationFrame(raf);
  }, [system, mode]);
  const want = useRef(page);
  useEffect(() => {
    want.current = page;
    pushTo(ref.current, [{ type: "navigate", path: page }]);
  }, [page]);
  // The frame says "ready" once its runtime listens; a page or language picked before that is sent again.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const w = ref.current?.contentWindow;
      if (!w || e.source !== w || e.data?.type !== "ready") return;
      const here = w.location.pathname + w.location.search;
      pushTo(ref.current, here !== want.current ? [{ type: "navigate", path: want.current }, ...latest.current] : latest.current);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);
  const onLoad = () => setTimeout(() => pushTo(ref.current, latest.current), 60);
  return (
    <div className="ob-preview-frame">
      <iframe ref={ref} src={src} title="Live preview of your library" onLoad={onLoad} />
    </div>
  );
}

/* ---------------- choice tiles ---------------- */

function ChoiceTiles<T extends Choice>({ choices, value, fallback, onPick, label, cols, render }: { choices: T[]; value?: string; fallback: string; onPick: (id: string) => void; label: string; cols: number; render?: (c: T) => React.ReactNode }) {
  const active = value ?? fallback;
  return (
    <div className="st-tiles" role="radiogroup" aria-label={label} style={{ ["--cols" as string]: cols }}>
      {choices.map((c) => (
        <button key={c.id} type="button" role="radio" aria-checked={active === c.id} className="st-tile" data-active={active === c.id ? "" : undefined} onClick={() => onPick(c.id)}>
          {render ? render(c) : null}
          <span className="st-tile-label">{c.label}</span>
          {c.hint ? <span className="st-tile-hint">{c.hint}</span> : null}
        </button>
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="ob-field">
      <span className="ob-field-label">{label}</span>
      {children}
    </div>
  );
}

/* ---------------- wizard ---------------- */

function StyleCard({ system, active, onPick }: { system: DesignSystem; active: boolean; onPick: () => void }) {
  const src = sourceOf(system.meta.id);
  return (
    <button type="button" role="radio" aria-checked={active} className="ob-look" data-active={active ? "" : undefined} onClick={onPick}>
      <LibraryCover system={system} />
      <span className="ob-look-text">
        <b>{system.meta.name}</b>
        <small>{system.meta.description}</small>
        {src ? <em className="ob-look-ref">In the spirit of {src.reference}</em> : null}
      </span>
    </button>
  );
}

function OnboardingInner() {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useChromeTheme();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [p, setP] = useState<Picks>(() => ({ name: "", category: CATEGORIES[0].id, lang: "en", starter: stylesFor(CATEGORIES[0].id).rec[0]?.meta.id ?? STYLES[0].meta.id }));
  const set = (patch: Partial<Picks>) => setP((x) => ({ ...x, ...patch }));
  const [pageIdx, setPageIdx] = useState(0);
  // The preview's own light/dark, so a dark-first style can show itself in dark without flipping the Studio.
  const [pmode, setPmode] = useState<"light" | "dark" | null>(null);
  const previewMode = pmode ?? mode;

  // Client-only: building a system stamps dates, which must not happen during the prerender.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const from = new URLSearchParams(location.search).get("from");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preselect the style picked in the workspace
    if (from && styleById(from)) setP((x) => ({ ...x, starter: from }));
    setMounted(true);
  }, []);

  const cat = getCategory(p.category) ?? CATEGORIES[0];
  const { rec, rest } = useMemo(() => stylesFor(p.category), [p.category]);
  const system = useMemo(() => (mounted ? build(p) : null), [p, mounted]);
  const base = styleById(p.starter) ?? STYLES[0];
  const pages = cat.pages;
  const pagePath = pages[Math.min(pageIdx, pages.length - 1)].path;
  const lang = cat.fa ? p.lang : "en";
  const page = lang === "fa" ? `${pagePath}?lang=fa` : pagePath;
  const last = step === STEPS.length - 1;
  const canNext = true;

  const pickCategory = (id: string) => {
    const first = stylesFor(id).rec[0]?.meta.id;
    setPageIdx(0);
    set({ category: id, ...(first ? { starter: first } : {}), ...(getCategory(id)?.fa ? {} : { lang: "en" as const }) });
    setPmode(first && darkFirst(first) ? "dark" : null);
  };
  const pickStyle = (id: string) => {
    set({ starter: id });
    setPmode(darkFirst(id) ? "dark" : null);
  };

  const create = async () => {
    if (!system) return;
    setBusy(true);
    try {
      const id = await createLibrary(system, "created with setup");
      try {
        localStorage.setItem(`normy:lib-ui:${id}`, JSON.stringify({ page }));
        localStorage.setItem("normy:studio-welcomed", "1");
        sessionStorage.setItem(`normy:welcome:${id}`, "1");
      } catch {
        /* ignore */
      }
      router.push(editorPath(id));
    } catch (e) {
      setBusy(false);
      toast({ title: "Couldn't create the library", description: (e as Error).message, variant: "danger" });
    }
  };
  const next = () => (last ? void create() : canNext && setStep(step + 1));

  const S = STEPS[step];
  return (
    <div className="ob-shell">
      <header className="ob-top">
        <NextLink href="/studio" className="ob-back">
          <Logo /> <span>Libraries</span>
        </NextLink>
        <ol className="ob-steps" aria-label="Setup steps">
          {STEPS.map((s, i) => (
            <li key={s.id} data-state={i < step ? "done" : i === step ? "now" : "todo"} aria-current={i === step ? "step" : undefined}>
              <button type="button" onClick={() => setStep(i)}>
                <span className="ob-step-dot">{i < step ? <Icon name="check" /> : i + 1}</span>
                <span className="ob-step-label">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="st-icon st-icon-lg" aria-label="Toggle light / dark" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
          <Icon name={mode === "dark" ? "moon" : "sun"} />
        </button>
      </header>

      <div className="ob-body">
        <section className="ob-form" aria-labelledby="ob-title">
          <div className="ob-scroll">
            <p className="ob-kicker">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 id="ob-title">{S.title}</h1>
            <p className="ob-hint">{S.hint}</p>

            {S.id === "site" ? (
              <>
                <div className="ob-cats" role="radiogroup" aria-label="Kind of website">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={p.category === c.id} className="ob-cat" data-active={p.category === c.id ? "" : undefined} onClick={() => pickCategory(c.id)}>
                      <Icon name={c.icon} />
                      <span>
                        <b>{c.label}</b>
                        <small>{c.hint}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <Field label="Language of the site">
                  <div className="ob-langs" role="radiogroup" aria-label="Language">
                    {(
                      [
                        ["en", "English", "Left to right"],
                        ["fa", "فارسی", "Right to left, for Iran"],
                      ] as const
                    ).map(([id, label, hint]) => {
                      const off = id === "fa" && !cat.fa;
                      return (
                        <button key={id} type="button" role="radio" aria-checked={lang === id} disabled={off} className="ob-purpose" data-active={lang === id ? "" : undefined} onClick={() => set({ lang: id })} title={off ? "No Persian sample site for this kind yet" : undefined}>
                          <span lang={id}>{label}</span>
                          <small>{off ? "Not for this kind yet" : hint}</small>
                        </button>
                      );
                    })}
                  </div>
                </Field>
                <Field label="Library name (optional)">
                  <input className="st-in ob-name" placeholder={`e.g. ${cat.label} design system`} aria-label="Library name" value={p.name} onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && next()} />
                </Field>
              </>
            ) : null}

            {S.id === "look" ? (
              <>
                <p className="ob-group-label">Made for {cat.label.toLowerCase()}</p>
                <div className="ob-looks" role="radiogroup" aria-label={`Styles made for ${cat.label}`}>
                  {rec.map((s) => (
                    <StyleCard key={s.meta.id} system={s} active={p.starter === s.meta.id} onPick={() => pickStyle(s.meta.id)} />
                  ))}
                </div>
                <p className="ob-group-label">More styles</p>
                <div className="ob-looks" role="radiogroup" aria-label="More styles">
                  {rest.map((s) => (
                    <StyleCard key={s.meta.id} system={s} active={p.starter === s.meta.id} onPick={() => pickStyle(s.meta.id)} />
                  ))}
                </div>
              </>
            ) : null}

            {S.id === "colour" ? (
              <>
                <Field label="Brand colour">
                  <div className="st-swatches" role="radiogroup" aria-label="Brand colour">
                    {BRAND_PRESETS.map((b) => {
                      const on = !p.hex && (p.brand ?? activeChoice(base, BRAND_CHOICES)) === b.id;
                      return (
                        <button key={b.id} type="button" role="radio" aria-checked={on} aria-label={b.label} title={b.label} className="st-swatch-btn" data-active={on ? "" : undefined} style={{ background: brandSwatch(b) }} onClick={() => set({ brand: b.id, hex: undefined })}>
                          {on ? <Icon name="check" /> : null}
                        </button>
                      );
                    })}
                    <label className="st-swatch-btn st-swatch-custom" data-active={p.hex ? "" : undefined} title="Any colour" style={{ background: p.hex ?? "conic-gradient(from 90deg, #f43f5e, #f59e0b, #22c55e, #06b6d4, #6366f1, #d946ef, #f43f5e)" }}>
                      <input type="color" aria-label="Custom brand colour" value={p.hex ?? "#3b5bdb"} onChange={(e) => set({ hex: e.target.value })} />
                    </label>
                  </div>
                  {!p.brand && !p.hex && activeChoice(base, BRAND_CHOICES) === "custom" ? <p className="st-note">Using the starter&apos;s own colour. Pick one to change it.</p> : null}
                </Field>
                <Field label="Neutrals">
                  <ChoiceTiles
                    label="Neutrals"
                    cols={5}
                    choices={NEUTRAL_CHOICES}
                    value={p.neutral}
                    fallback={activeChoice(base, NEUTRAL_CHOICES)}
                    onPick={(id) => set({ neutral: id })}
                    render={(c) => (
                      <span className="st-neutral">
                        {c.swatch.map((s, i) => (
                          <span key={i} style={{ background: s }} />
                        ))}
                      </span>
                    )}
                  />
                </Field>
              </>
            ) : null}

            {S.id === "type" ? (
              <>
                <Field label="Font pairing">
                  <ChoiceTiles
                    label="Font pairing"
                    cols={4}
                    choices={TYPE_CHOICES}
                    value={p.type}
                    fallback={activeChoice(base, TYPE_CHOICES)}
                    onPick={(id) => set({ type: id })}
                    render={(c) => (
                      <span className="st-type" style={{ fontFamily: c.display }}>
                        Aa
                      </span>
                    )}
                  />
                </Field>
                <Field label="Corners">
                  <ChoiceTiles label="Corners" cols={5} choices={CORNER_CHOICES} value={p.corners} fallback={activeChoice(base, CORNER_CHOICES)} onPick={(id) => set({ corners: id })} render={(c) => <span className="st-corner" style={{ borderTopLeftRadius: c.r === "999px" ? "18px" : c.r }} />} />
                </Field>
                <Field label="Spacing">
                  <ChoiceTiles label="Spacing" cols={4} choices={DENSITY_CHOICES} value={p.density} fallback={activeChoice(base, DENSITY_CHOICES)} onPick={(id) => set({ density: id })} />
                </Field>
              </>
            ) : null}

            {S.id === "motion" ? (
              <>
                <Field label="Depth">
                  <ChoiceTiles label="Depth" cols={4} choices={DEPTH_CHOICES} value={p.depth} fallback={activeChoice(base, DEPTH_CHOICES)} onPick={(id) => set({ depth: id })} render={(c) => <span className="st-depth" style={{ boxShadow: c.preview }} />} />
                </Field>
                <Field label="Motion">
                  <ChoiceTiles label="Motion" cols={5} choices={MOTION_CHOICES} value={p.motion} fallback={activeChoice(base, MOTION_CHOICES)} onPick={(id) => set({ motion: id })} render={(c) => <span className="st-motion" data-kind={c.id} />} />
                </Field>
                <div className="ob-summary">
                  <b>Ready when you are</b>
                  <p>
                    <strong>{p.name || "Your library"}</strong> starts from <strong>{base.meta.name}</strong> with your choices on top. Next, the Studio opens it: click anything on a page to fine-tune it, set up entrance and hover motion, and export it for your AI agents.
                  </p>
                </div>
              </>
            ) : null}
          </div>

          <footer className="ob-foot">
            {step > 0 ? (
              <button type="button" className="st-btn st-btn-ghost" onClick={() => setStep(step - 1)}>
                <Icon name="arrow-left" /> Back
              </button>
            ) : (
              <NextLink href="/studio" className="st-btn st-btn-ghost">
                Cancel
              </NextLink>
            )}
            <span className="ob-foot-spacer" />
            {S.id === "look" ? (
              <>
                <button type="button" className="st-btn st-btn-ghost" onClick={() => setStep(step + 1)}>
                  Fine-tune first
                </button>
                <button type="button" className="st-btn st-btn-primary" onClick={() => void create()} disabled={busy}>
                  {busy ? "Creating…" : `Use ${base.meta.name}`} <Icon name="check" />
                </button>
              </>
            ) : (
              <>
                {step > 1 && !last ? (
                  <button type="button" className="st-btn st-btn-ghost" onClick={() => void create()} disabled={busy}>
                    Skip the rest
                  </button>
                ) : null}
                <button type="button" className="st-btn st-btn-primary" onClick={next} disabled={!canNext || busy}>
                  {last ? (busy ? "Creating…" : "Create library") : "Continue"} <Icon name={last ? "check" : "arrow-right"} />
                </button>
              </>
            )}
          </footer>
        </section>

        <section className="ob-preview" aria-label="Live preview">
          <div className="ob-preview-bar">
            <span className="ob-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {pages.length > 1 ? (
              <span className="ob-pages" role="tablist" aria-label="Sample pages">
                {pages.map((x, i) => (
                  <button key={x.path} type="button" role="tab" aria-selected={pagePath === x.path} data-active={pagePath === x.path ? "" : undefined} onClick={() => setPageIdx(i)}>
                    {x.title}
                  </button>
                ))}
              </span>
            ) : (
              <span className="ob-url">{pages[0].title}</span>
            )}
            <span className="ob-foot-spacer" />
            <span className="ob-live">{base.meta.name}</span>
            <button type="button" className="st-icon" aria-label={`Preview in ${previewMode === "dark" ? "light" : "dark"} mode`} title="Light / dark preview" onClick={() => setPmode(previewMode === "dark" ? "light" : "dark")}>
              <Icon name={previewMode === "dark" ? "moon" : "sun"} />
            </button>
            {step === 1 ? (
              <a className="st-icon" href={`${pagePath}?style=${base.meta.id}&mode=${previewMode}${lang === "fa" ? "&lang=fa" : ""}`} target="_blank" rel="noreferrer" aria-label="Open the full page in a new tab" title="Open full page">
                <Icon name="external" />
              </a>
            ) : null}
          </div>
          {system ? <LivePreview system={system} page={page} mode={previewMode} /> : <div className="ob-preview-frame" />}
        </section>
      </div>
    </div>
  );
}

export function Onboarding() {
  return (
    <Toaster>
      <OnboardingInner />
    </Toaster>
  );
}

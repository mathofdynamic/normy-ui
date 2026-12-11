"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Toaster, useToast } from "@/components/normy";
import { Icon, type IconName } from "@/components/normy/icon";
import { cloneSystem } from "@/engine/system";
import { STARTERS } from "@/engine/systems";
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

const PURPOSES: Array<{ id: string; label: string; icon: IconName; page: string; product: string }> = [
  { id: "marketing", label: "Marketing site", icon: "rocket", page: "/preview/saas", product: "A marketing website that explains the product and turns visitors into sign-ups." },
  { id: "saas", label: "SaaS app", icon: "layout", page: "/preview/app", product: "A web app people use every day: dashboards, tables, settings and forms." },
  { id: "store", label: "Online store", icon: "bag", page: "/preview/shop", product: "An online store: product listings, product pages and checkout." },
  { id: "portfolio", label: "Portfolio", icon: "image", page: "/preview/portfolio", product: "A portfolio that shows off work and case studies." },
  { id: "content", label: "Blog or docs", icon: "file", page: "/preview/blog", product: "A content site: articles, documentation and long-form reading." },
  { id: "other", label: "Something else", icon: "sparkle", page: "/preview/saas", product: "" },
];

interface Picks {
  name: string;
  purpose: string;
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
  { id: "name", label: "Name", title: "Name your library", hint: "And tell us what you'll build with it. We'll preview it on a matching page." },
  { id: "look", label: "Look", title: "Pick a starting look", hint: "A complete style to build on. Everything after this step adjusts it." },
  { id: "colour", label: "Colour", title: "Choose your colours", hint: "Your brand colour drives buttons, links, focus rings and charts, in light and dark." },
  { id: "type", label: "Type & shape", title: "Type, corners and spacing", hint: "How your text reads and how much room everything gets." },
  { id: "motion", label: "Depth & motion", title: "Depth and motion", hint: "How surfaces lift off the page, and how the interface moves." },
] as const;

function build(p: Picks): DesignSystem {
  const starter = STARTERS.find((s) => s.meta.id === p.starter) ?? STARTERS[0];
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
  const purpose = PURPOSES.find((x) => x.id === p.purpose);
  return {
    ...s,
    meta: { ...s.meta, id: "draft", name: p.name.trim() || "Untitled library", description: purpose && purpose.id !== "other" ? purpose.label : undefined, tags: purpose ? [purpose.id] : [], basedOn: starter.meta.id },
    guide: { feel: "", product: purpose?.product ?? "", packs: starter.guide?.packs ?? [], rules: [], lessons: "", language: "", ...(starter.guide ?? {}), ...(purpose?.product ? { product: purpose.product } : {}) },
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
  useEffect(() => {
    pushTo(ref.current, [{ type: "navigate", path: page }]);
  }, [page]);
  return (
    <div className="ob-preview-frame">
      <iframe ref={ref} src={src} title="Live preview of your library" onLoad={() => setTimeout(() => pushTo(ref.current, latest.current), 60)} />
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

function OnboardingInner() {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useChromeTheme();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [p, setP] = useState<Picks>({ name: "", purpose: "marketing", starter: STARTERS[0].meta.id });
  const set = (patch: Partial<Picks>) => setP((x) => ({ ...x, ...patch }));

  // Client-only: building a system stamps dates, which must not happen during the prerender.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const from = new URLSearchParams(location.search).get("from");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preselect the starter picked in the workspace
    if (from && STARTERS.some((s) => s.meta.id === from)) setP((x) => ({ ...x, starter: from }));
    setMounted(true);
  }, []);

  const system = useMemo(() => (mounted ? build(p) : null), [p, mounted]);
  const base = STARTERS.find((s) => s.meta.id === p.starter) ?? STARTERS[0];
  const page = PURPOSES.find((x) => x.id === p.purpose)?.page ?? "/preview/saas";
  const last = step === STEPS.length - 1;
  const canNext = step !== 0 || p.name.trim().length > 0;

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
              <button type="button" disabled={i > step && !canNext} onClick={() => (i <= step || canNext) && setStep(i)}>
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

            {S.id === "name" ? (
              <>
                <Field label="Library name">
                  <input
                    className="st-in ob-name"
                    autoFocus
                    placeholder="e.g. Acme Design System"
                    aria-label="Library name"
                    value={p.name}
                    onChange={(e) => set({ name: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && next()}
                  />
                </Field>
                <Field label="What will you build with it?">
                  <div className="ob-purposes" role="radiogroup" aria-label="What will you build">
                    {PURPOSES.map((x) => (
                      <button key={x.id} type="button" role="radio" aria-checked={p.purpose === x.id} className="ob-purpose" data-active={p.purpose === x.id ? "" : undefined} onClick={() => set({ purpose: x.id })}>
                        <Icon name={x.icon} />
                        <span>{x.label}</span>
                      </button>
                    ))}
                  </div>
                </Field>
              </>
            ) : null}

            {S.id === "look" ? (
              <div className="ob-looks" role="radiogroup" aria-label="Starting look">
                {STARTERS.map((s) => (
                  <button key={s.meta.id} type="button" role="radio" aria-checked={p.starter === s.meta.id} className="ob-look" data-active={p.starter === s.meta.id ? "" : undefined} onClick={() => set({ starter: s.meta.id })}>
                    <LibraryCover system={s} />
                    <span className="ob-look-text">
                      <b>{s.meta.name}</b>
                      <small>{s.meta.description}</small>
                    </span>
                  </button>
                ))}
              </div>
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
                    <strong>{p.name || "Your library"}</strong> starts from <strong>{STARTERS.find((s) => s.meta.id === p.starter)?.meta.name}</strong> with your choices on top. Next, the Studio opens it: click anything on a page to fine-tune it, set up entrance and hover motion, and export it for your AI agents.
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
            {step > 0 && !last ? (
              <button type="button" className="st-btn st-btn-ghost" onClick={() => void create()} disabled={busy}>
                Skip the rest
              </button>
            ) : null}
            <button type="button" className="st-btn st-btn-primary" onClick={next} disabled={!canNext || busy}>
              {last ? (busy ? "Creating…" : "Create library") : "Continue"} <Icon name={last ? "check" : "arrow-right"} />
            </button>
          </footer>
        </section>

        <section className="ob-preview" aria-label="Live preview">
          <div className="ob-preview-bar">
            <span className="ob-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            <span className="ob-url">{page.replace("/preview", "") || "/"}</span>
            <span className="ob-live">Live preview</span>
          </div>
          {system ? <LivePreview system={system} page={page} mode={mode} /> : <div className="ob-preview-frame" />}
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

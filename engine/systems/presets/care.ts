import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Care: made from the clinic-design skill (~/.claude/skills/clinic-design).
 * Style reference: Headspace. Values are the skill's measured ones
 * (references/design-rules.md, assets/clinic.css) for accent #0b5fd9 and
 * the "bright" tone: white page, sand quiet cards, one warm field colour
 * as whole floors meeting in a shallow arc, huge tight 700 headlines,
 * pill buttons with a hard 2px shadow, ink for "selected".
 *
 * Persian: the `fa` field sets `--site-fa: 1` under :root:lang(fa).
 * Type tokens read it so Persian gets letter-spacing 0, taller lines and
 * display sizes ~6% smaller, as the skill's assets/fa templates do.
 * ------------------------------------------------------------------ */

const FA = "var(--site-fa, 0)";
/** Latin tracking that falls to 0 for Persian. */
const track = (em: number) => `calc(${em}em * (1 - ${FA}))`;
/** Line height that grows for Persian (Vazirmatn fills the line). */
const lead = (en: number, fa: number) => `calc(${en} + ${FA} * ${+(fa - en).toFixed(3)})`;
/** Size in px that shrinks a little for Persian. */
const fs = (px: number, faPx = px) => `calc(${px / 16}rem - ${FA} * ${(px - faPx) / 16}rem)`;

/* ---------------- palette (accent #0b5fd9, tone bright) ---------------- */
const INK = "#2d2c2b";
const INK2 = "#44423f";
const INK3 = "#5f5c59";
const SAND = "#f9f4f2";
const SAND2 = "#f2e9e4";
const LINE = "#e2ded9";
const RULE = "#c4c0bd";
const ACCENT = "#0b5fd9";
const ACCENT_D = "color-mix(in oklab, #0b5fd9 86%, #000)";
const ALERT = "#b3261e";
const K = {
  field: "oklch(0.87 0.172 89.78)", // c3, the warm yellow floor
  pink: "oklch(0.86 0.085 344.78)", // c5
  sky1: "oklch(0.76 0.075 275.78)",
  sky2: "oklch(0.83 0.115 349.78)",
  sky3: "oklch(0.84 0.09 27.78)",
  skyA: "oklch(0.58 0.145 245.78)",
  skyB: "oklch(0.592 0.13 239.78)",
  deep: "oklch(0.25 0.1 273.78)",
  c1: "oklch(0.519 0.2 259.78)",
  c1d: "oklab(0.453 -0.028 -0.170)",
  c2: "oklch(0.8 0.115 235.78)",
  c4: "oklch(0.71 0.185 44.78)",
  c4d: "oklch(0.63 0.2 34.78)",
  c6: "oklch(0.64 0.14 154.78)",
  c6d: "oklch(0.52 0.125 154.78)",
  accentL: "oklch(0.87 0.075 259.78)",
};

/* Dark mode: the page goes warm near-black, sand cards go warm grey; colour floors keep their colour. */
const D = {
  bg: "#1b1918",
  surface: "#211f1d",
  sand: "#2a2624",
  sand2: "#35302d",
  line: "#433d39",
  text: "#f6f1ee",
  text2: "#ddd6d1",
  text3: "#b9b0aa",
  accent: "#2a6fe0",
};

const sh = (...layers: Array<[number, number, number, number, string, boolean?]>) => ({
  kind: "shadow" as const,
  layers: layers.map(([x, y, blur, spread, color, inset]) => ({ x, y, blur, spread, color, inset })),
});
const bz = (p: [number, number, number, number]) => ({ kind: "easing" as const, type: "bezier" as const, p });
const lin = (angle: number, ...stops: Array<[string, number]>) => ({ kind: "gradient" as const, type: "linear" as const, angle, stops: stops.map(([color, pos]) => ({ color, pos })) });

const PRESS = sh([0, 2, 0, 0, "rgba(65, 61, 69, 0.2)"]);

/** Light colour floor (field, pink, sky): text stays ink in both modes. */
const onLight: Props = {
  color: INK,
  "--n-color-text": INK,
  "--n-color-text-muted": INK2,
  "--n-color-text-subtle": INK3,
  "--n-color-link": INK,
  "--n-color-surface-inverse": INK,
  "--n-color-text-inverse": "#ffffff",
  "--n-color-surface-sunken": SAND,
  "--n-color-border": "rgba(45, 44, 43, 0.18)",
  "--n-color-focus": INK,
};
/** Strong colour floor (accent, deep, sky panel, posters): white text. */
const onDark: Props = {
  color: "#ffffff",
  "--n-color-text": "#ffffff",
  "--n-color-text-muted": "rgba(255, 255, 255, 0.92)",
  "--n-color-text-subtle": "rgba(255, 255, 255, 0.82)",
  "--n-color-link": "#ffffff",
  "--n-color-surface-inverse": INK,
  "--n-color-text-inverse": "#ffffff",
  "--n-color-surface-sunken": SAND,
  "--n-color-border": "rgba(255, 255, 255, 0.3)",
  "--n-color-focus": "#ffffff",
};

/* Shallow arc where a white floor meets a colour floor (the skill's arc-t, 54px deep at 1440, ~24px on phones). */
const ARC_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 50' preserveAspectRatio='none'%3E%3Cpath d='M0 1Q720 101 1440 1V50H0z'/%3E%3C/svg%3E")`;
const arcTop = (depth: string): Props => ({
  "mask-image": `${ARC_SVG}, linear-gradient(#000, #000)`,
  "mask-size": `100% ${depth}, 100% calc(100% - ${depth} + 1px)`,
  "mask-position": "top, bottom",
  "mask-repeat": "no-repeat",
  "-webkit-mask-image": `${ARC_SVG}, linear-gradient(#000, #000)`,
  "-webkit-mask-size": `100% ${depth}, 100% calc(100% - ${depth} + 1px)`,
  "-webkit-mask-position": "top, bottom",
  "-webkit-mask-repeat": "no-repeat",
});

/* Posters and panels: a flat colour, then a fade to a dark shade of the same colour from 46% down. */
const posterFade = (c: string) => lin(180, ["transparent", 46], [`color-mix(in oklab, ${c} 66%, #1a0d05)`, 76], [`color-mix(in oklab, ${c} 48%, #1a0d05)`, 100]);

const CARD_TONES: Array<[string, string, Props]> = [
  ["pink", K.pink, onLight],
  ["field", K.field, onLight],
  ["blue", ACCENT, onDark],
  ["orange", K.c4d, onDark],
  ["green", K.c6d, onDark],
  ["navy", K.c1d, onDark],
];

export const care = createSystem(
  {
    id: "care",
    name: "Care",
    description: "Warm and clear: a white page with sand quiet cards, whole floors of one warm colour meeting in a shallow arc, very large tight bold headlines and pill buttons with a hard little shadow.",
    tags: ["preset", "clinic", "health", "friendly", "rounded", "bright"],
  },
  {
    tokens: {
      /* colour */
      "color.bg": "#ffffff",
      "color.surface": "#ffffff",
      "color.surface-raised": "#ffffff",
      "color.surface-sunken": SAND,
      "color.surface-inverse": INK,
      "color.overlay": "rgba(45, 44, 43, 0.5)",
      "color.text": INK,
      "color.text-muted": INK2,
      "color.text-subtle": INK3,
      "color.text-inverse": "#ffffff",
      "color.text-on-accent": "#ffffff",
      "color.border": LINE,
      "color.border-strong": "#8d8793",
      "color.border-subtle": RULE,
      "color.accent": ACCENT,
      "color.accent-hover": ACCENT_D,
      "color.accent-soft": "oklch(0.945 0.032 259.78)",
      "color.accent-text": "color-mix(in oklab, #0b5fd9 88%, #000)",
      "color.success": "#0d7a45",
      "color.success-soft": "#e4f3e8",
      "color.success-text": "#14592b",
      "color.warning": K.field,
      "color.warning-soft": "oklch(0.95 0.06 89.78)",
      "color.warning-text": "#6b4e00",
      "color.danger": ALERT,
      "color.danger-soft": SAND,
      "color.danger-text": ALERT,
      "color.info": ACCENT,
      "color.info-soft": "oklch(0.945 0.032 259.78)",
      "color.info-text": "color-mix(in oklab, #0b5fd9 88%, #000)",
      "color.focus": INK,
      "color.selection": "oklch(0.87 0.172 89.78 / 0.6)",
      "color.link": INK,
      "color.shadow": "#413d45",
      "color.chart-1": ACCENT,
      "color.chart-2": K.field,
      "color.chart-3": K.c4,
      "color.chart-4": K.pink,
      "color.chart-5": K.c6,
      "color.chart-6": K.deep,

      /* type: one family, Hanken Grotesk 700 / 400; Persian falls back to Vazirmatn */
      "font.display": "var(--font-hanken), var(--font-vazirmatn), 'Segoe UI', ui-sans-serif, sans-serif",
      "font.body": "var(--font-hanken), var(--font-vazirmatn), 'Segoe UI', ui-sans-serif, sans-serif",
      "font.heading": "var(--n-font-display)",
      "font.mono": "var(--font-dm-mono), ui-monospace, monospace",
      "text.xs": fs(14),
      "text.sm": fs(16, 15),
      "text.base": fs(18, 17),
      "text.lg": fs(20, 19),
      "text.xl": `calc(clamp(1.5rem, 1.1rem + 1.4vw, 2rem) * (1 - ${FA} * 0.06))`,
      "text.2xl": `calc(clamp(2rem, 1.6rem + 1.2vw, 2.5rem) * (1 - ${FA} * 0.06))`,
      "text.3xl": `calc(clamp(2.125rem, 1.4rem + 2.2vw, 3rem) * (1 - ${FA} * 0.06))`,
      "text.4xl": `calc(clamp(2.375rem, 1.5rem + 2.8vw, 3.5rem) * (1 - ${FA} * 0.06))`,
      "text.5xl": `calc(clamp(2.5rem, 1.5rem + 3.4vw, 4rem) * (1 - ${FA} * 0.06))`,
      "text.display": `calc(clamp(2.75rem, 1.6rem + 4.5vw, 5rem) * (1 - ${FA} * 0.08))`,
      "weight.regular": 400,
      "weight.medium": 500,
      "weight.semibold": 700,
      "weight.bold": 700,
      "weight.heading": 700,
      "leading.tight": lead(1.08, 1.32),
      "leading.snug": lead(1.2, 1.45),
      "leading.normal": lead(1.5, 1.8),
      "leading.relaxed": lead(1.6, 1.9),
      "tracking.tighter": track(-0.027),
      "tracking.tight": track(-0.012),
      "tracking.normal": "0em",
      "tracking.wide": "0em",
      "tracking.caps": "0em",
      "type.label-case": "none",
      "type.label-font": "var(--n-font-body)",
      "type.measure": "36em",

      /* space: 128px between sections (72 on phones), 1344 column with 48px sides (24 on phones) */
      "space.unit": "4px",
      "size.control-xs": "28px",
      "size.control-sm": "40px",
      "size.control-md": "48px",
      "size.control-lg": "62px",
      "size.container": "1440px",
      "size.container-narrow": "984px",
      "size.gutter": "clamp(1.5rem, 0.6rem + 3.4vw, 3rem)",
      "size.section": "clamp(4.5rem, 2.6rem + 6.4vw, 8rem)",

      /* shape: 8 doors and pop cards, 12 pictures and options, 16 cards and panels, pills for buttons */
      "radius.base": "8px",
      "radius.control": "999px",
      "radius.card": "16px",
      "radius.overlay": "16px",
      "radius.badge": "999px",
      "radius.input": "8px",
      "border.hairline": "1px",
      "border.thin": "2px",
      "border.thick": "2px",
      "border.heavy": "4px",

      /* shadow: only the hard 0 2px 0 under buttons; the huge button and bubbles get one soft shadow */
      "shadow.1": PRESS,
      "shadow.2": "none",
      "shadow.3": PRESS,
      "shadow.4": sh([0, 4, 8, 0, "rgba(0, 0, 0, 0.24)"]),
      "shadow.5": sh([0, 8, 24, 0, "rgba(0, 0, 0, 0.2)"]),
      "shadow.press": PRESS,
      "shadow.halo": sh([0, 0, 0, 3, INK]),

      /* motion: buttons and borders .2s, sections rise 18px in .5s once, nothing loops */
      "duration.instant": 60,
      "duration.fast": 200,
      "duration.base": 200,
      "duration.slow": 500,
      "duration.slower": 600,
      "easing.standard": bz([0.25, 0.1, 0.25, 1]),
      "easing.enter": bz([0.2, 0.6, 0.2, 1]),
      "easing.emphasized": bz([0.2, 0.6, 0.2, 1]),
      "easing.spring": bz([0.2, 0.6, 0.2, 1]),
      "motion.page-effect": "fade",
      "motion.page-duration": 300,

      /* a11y: 3px ink ring 3px away, 48px targets */
      "focus.width": "3px",
      "focus.offset": "3px",
      "target.min": "44px",
    },
    dark: {
      "color.bg": D.bg,
      "color.surface": D.surface,
      "color.surface-raised": D.surface,
      "color.surface-sunken": D.sand,
      "color.surface-inverse": D.text,
      "color.overlay": "rgba(0, 0, 0, 0.6)",
      "color.text": D.text,
      "color.text-muted": D.text2,
      "color.text-subtle": D.text3,
      "color.text-inverse": INK,
      "color.text-on-accent": "#ffffff",
      "color.border": D.line,
      "color.border-strong": "#8f8781",
      "color.border-subtle": "#4d4642",
      "color.accent": D.accent,
      "color.accent-hover": "color-mix(in oklab, #2a6fe0 86%, #000)",
      "color.accent-soft": "oklch(0.32 0.07 259.78)",
      "color.accent-text": "#8fb6ff",
      "color.success": "#3fae74",
      "color.success-soft": "#1f3328",
      "color.success-text": "#8fd9ad",
      "color.warning": K.field,
      "color.warning-soft": "#3a3214",
      "color.warning-text": "#f2d27a",
      "color.danger": "#c7362c",
      "color.danger-soft": D.sand,
      "color.danger-text": "#ff9b8f",
      "color.info": D.accent,
      "color.info-soft": "oklch(0.32 0.07 259.78)",
      "color.info-text": "#8fb6ff",
      "color.focus": D.text,
      "color.selection": "oklch(0.87 0.172 89.78 / 0.35)",
      "color.link": D.text,
      "color.shadow": "#000000",
      "color.chart-1": "#4f8cf0",
      "color.chart-2": K.field,
      "color.chart-3": K.c4,
      "color.chart-4": K.pink,
      "color.chart-5": K.c6,
      "color.chart-6": K.c2,
      "shadow.1": sh([0, 2, 0, 0, "rgba(0, 0, 0, 0.45)"]),
      "shadow.3": sh([0, 2, 0, 0, "rgba(0, 0, 0, 0.45)"]),
      "shadow.press": sh([0, 2, 0, 0, "rgba(0, 0, 0, 0.45)"]),
      "shadow.halo": sh([0, 0, 0, 3, D.text]),
    },
    // Persian: one flag the type tokens read (letter-spacing 0, taller lines, slightly smaller display sizes).
    fa: { "--site-fa": "1" },
    rules: [
      /* ---------- type ---------- */
      r({ component: "heading" }, { letterSpacing: "{tracking.tighter}", lineHeight: "{leading.tight}" }),
      r({ component: "heading", variant: "display" }, { lineHeight: lead(1.1, 1.3) }),
      r({ component: "heading", variant: "h1" }, { lineHeight: lead(1, 1.3) }),
      r({ component: "heading", variant: "h2" }, { lineHeight: lead(1.08, 1.32) }),
      r({ component: "heading", variant: "h3" }, { lineHeight: lead(1.15, 1.4) }),
      r({ component: "heading", variant: "h4" }, { lineHeight: lead(1.2, 1.45), letterSpacing: track(-0.028) }),
      r({ component: "heading", variant: "h5" }, { lineHeight: lead(1.2, 1.45), letterSpacing: track(-0.01) }),
      r({ component: "heading", variant: "eyebrow" }, { fontSize: "{text.sm}", fontWeight: 700, color: "{color.text-muted}" }),
      r({ component: "text", variant: "lead" }, { fontSize: "{text.lg}", color: "{color.text-muted}", lineHeight: "{leading.normal}" }),
      r({ component: "text", variant: "small" }, { fontSize: "{text.sm}", color: "{color.text-muted}" }),
      r({ component: "text", variant: "caption" }, { fontSize: "{text.xs}", color: "{color.text-subtle}", lineHeight: lead(1.45, 1.7) }),
      r({ component: "text", variant: "label" }, { fontSize: "{text.xs}", color: "{color.text-subtle}", fontWeight: 400 }),
      r({ component: "text", variant: "strong" }, { fontWeight: 700 }),
      r({ component: "link" }, { color: "{color.link}", textDecorationColor: "currentColor", textUnderlineOffset: "0.16em", textDecorationThickness: "1px", transitionDuration: "{duration.base}" }),
      r({ component: "link", state: "hover" }, { textDecorationThickness: "2px" }),
      r({ component: "link", variant: "subtle" }, { color: "inherit", textDecorationLine: "none" }),
      r({ component: "link", variant: "nav" }, { color: "{color.text}", fontSize: "{text.sm}", display: "none", minHeight: "44px", gap: "8px", whiteSpace: "nowrap" }),
      // Header utilities (phone, larger text) move into the menu on phones.
      r({ component: "link", variant: "nav", bp: "lg" }, { display: "inline-flex" }),
      r({ component: "link", variant: "nav", state: "hover" }, { textDecorationLine: "underline", textDecorationThickness: "2px", textUnderlineOffset: "8px" }),
      r({ component: "link", variant: "strong" }, { color: "{color.text}", fontWeight: 500, fontSize: "{text.lg}", textDecorationColor: "currentColor" }),

      /* ---------- layout bands ---------- */
      r({ component: "container", variant: "narrow" }, { maxWidth: "{size.container-narrow}" }),
      r({ component: "section" }, { paddingY: "{size.section}" }),
      r({ component: "section", size: "sm" }, { paddingY: "clamp(2.5rem, 1.6rem + 3vw, 4.5rem)" }),
      r({ component: "section", variant: "muted" }, { bg: "{color.surface-sunken}" }),
      // The one field floor: yellow, ink text in both modes. Size lg is the closing, with its arc on top.
      r({ component: "section", variant: "accent" }, { bg: K.field, ...onLight, "--n-color-surface-sunken": SAND }),
      r({ component: "section", variant: "accent", size: "sm" }, { paddingY: "24px" }),
      r({ component: "section", variant: "accent", size: "lg" }, { paddingTop: "clamp(6rem, 4rem + 6vw, 11rem)", paddingBottom: 0, overflow: "hidden", textAlign: "center", ...arcTop("clamp(24px, 1rem + 2.6vw, 54px)") }),
      r({ component: "section", variant: "inverse" }, { bg: K.deep, ...onDark }),
      // Box accent = the announcement strip in the field colour.
      r({ component: "box", variant: "accent" }, { bg: K.field, ...onLight, radius: 0, minHeight: "58px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: "{text.base}", lineHeight: 1.35 }),
      r({ component: "box", variant: "accent", size: "sm" }, { paddingY: "10px", paddingX: "24px" }),
      r({ component: "box", variant: "sunken" }, { bg: "{color.surface-sunken}", radius: "{radius.card}" }),
      r({ component: "box", variant: "surface" }, { bg: "{color.surface-sunken}", borderWidth: 0, radius: "{radius.card}" }),
      r({ component: "box", variant: "inverse" }, { bg: K.deep, ...onDark }),
      r({ component: "box", size: "lg" }, { padding: "clamp(1.5rem, 0.8rem + 2.4vw, 3rem)" }),
      r({ component: "box", size: "xl" }, { padding: "clamp(1.5rem, 0.4rem + 3.6vw, 4rem)" }),
      r({ component: "divider" }, { borderColor: "{color.border}", borderTopWidth: "2px" }),

      /* ---------- header ---------- */
      r({ component: "navbar" }, { bg: "{color.bg}", borderBottomWidth: 0, position: "sticky", top: 0 }),
      r({ component: "navbar", part: "inner" }, { height: "64px", gap: "8px", maxWidth: "{size.container}" }),
      r({ component: "navbar", part: "toggle" }, { "--n-size-control-md": "44px", "margin-inline-end": "-8px" }),
      r({ component: "navbar", part: "inner", bp: "md" }, { height: "80px", gap: "20px" }),
      r({ component: "navbar", part: "brand" }, { fontSize: "clamp(1.125rem, 0.95rem + 0.6vw, 1.5rem)", fontWeight: 700, letterSpacing: track(-0.012), gap: "8px", minHeight: "48px", "margin-inline-end": "clamp(0px, 2vw, 32px)" }),
      r({ component: "navbar", part: "nav" }, { gap: "20px", marginLeft: 0, "margin-inline-start": "20px" }),
      r({ component: "navbar", part: "nav", bp: "md" }, { display: "none" }),
      r({ component: "navbar", part: "nav", bp: "xl" }, { display: "flex" }),
      r({ component: "navbar", part: "link" }, { fontSize: "{text.sm}", color: "{color.text}", paddingX: 0, height: "48px", radius: 0, textUnderlineOffset: "8px", textDecorationThickness: "2px" }),
      r({ component: "navbar", part: "link", state: "hover" }, { bg: "transparent", textDecorationLine: "underline" }),
      r({ component: "navbar", part: "link", state: "current" }, { fontWeight: 400, textDecorationLine: "underline" }),
      r({ component: "navbar", part: "actions" }, { gap: "clamp(8px, 1vw, 26px)", marginLeft: 0, "margin-inline-start": "auto" }),
      r({ component: "navbar", part: "actions", bp: "md" }, { marginLeft: 0, "margin-inline-start": "auto" }),
      r({ component: "navbar", part: "toggle", bp: "md" }, { display: "inline-flex" }),
      r({ component: "navbar", part: "toggle", bp: "xl" }, { display: "none" }),
      r({ component: "navbar", part: "mobile" }, { borderTopWidth: 0, paddingBottom: "24px", gap: 0 }),
      r({ component: "navbar", part: "mobile", state: "open", bp: "md" }, { display: "flex" }),
      r({ component: "navbar", part: "mobile", state: "open", bp: "xl" }, { display: "none" }),
      r({ component: "navbar", part: "mobile" }, { fontSize: "1.375rem" }),

      /* ---------- hero: sky gradient floor, 64px title, one xl button ---------- */
      r({ component: "hero" }, { paddingY: 0, overflow: "clip", gradient: lin(180, [K.sky1, 0], [K.sky2, 58], [K.sky3, 100]), ...onLight }),
      r({ component: "hero", part: "inner" }, { maxWidth: "1280px", gap: "40px", paddingTop: "48px", paddingBottom: "30px" }),
      r({ component: "hero", part: "inner", bp: "lg" }, { gridTemplateColumns: "minmax(0, 480px) minmax(0, 1fr)", minHeight: "575px", paddingTop: "44px", paddingBottom: "22px" }),
      r({ component: "hero", part: "copy" }, { gap: "16px", alignItems: "center", textAlign: "center", enterEffect: "rise", enterY: 18, enterDuration: 500, enterStagger: 60 }),
      r({ component: "hero", part: "copy", bp: "lg" }, { alignItems: "flex-start", textAlign: "start" }),
      r({ component: "hero", part: "actions" }, { justifyContent: "center" }),
      r({ component: "hero", part: "actions", bp: "lg" }, { justifyContent: "flex-start" }),
      r({ component: "hero", part: "meta" }, { justifyContent: "center" }),
      r({ component: "hero", part: "meta", bp: "lg" }, { justifyContent: "flex-start" }),
      r({ component: "hero", part: "title" }, { fontSize: "{text.5xl}", lineHeight: lead(1, 1.3), letterSpacing: "{tracking.tighter}", fontWeight: 700 }),
      r({ component: "hero", part: "lead" }, { fontSize: "{text.base}", color: "{color.text}", maxWidth: "460px", lineHeight: "{leading.normal}" }),
      r({ component: "hero", part: "actions" }, { marginTop: "12px", gap: "12px" }),
      r({ component: "hero", part: "meta" }, { fontSize: "0.9375rem", color: "{color.text}", gap: "6px", marginTop: "-4px" }),
      r({ component: "hero", part: "media" }, { justifySelf: "center", width: "min(100%, 540px)", enterEffect: "rise", enterY: 18, enterScale: 1, enterDuration: 600 }),
      r({ component: "hero", variant: "centered", part: "title" }, { fontSize: "{text.display}" }),

      /* ---------- buttons: 48px pills, 700 16px, hard 2px shadow; lg = the xl hero button ---------- */
      r({ component: "button" }, { height: "auto", minHeight: "{size.control-md}", paddingX: "26px", paddingY: "11px", fontSize: "{text.sm}", fontWeight: 700, lineHeight: 1.15, letterSpacing: 0, gap: "10px", radius: "999px", transitionProperty: "colors, transform", transitionDuration: "{duration.base}", textAlign: "center" }),
      r({ component: "button", state: "active" }, { translateY: 1, shadow: "none" }),
      r({ component: "button", variant: "solid" }, { shadow: "{shadow.press}" }),
      r({ component: "button", variant: "ink" }, { bg: "{color.surface-inverse}", color: "{color.text-inverse}", shadow: "{shadow.press}" }),
      r({ component: "button", variant: "ink", state: "hover" }, { opacity: 1, bg: `color-mix(in oklab, var(--n-color-surface-inverse) 86%, var(--n-color-bg))` }),
      r({ component: "button", variant: "soft" }, { bg: SAND, color: INK2, shadow: "{shadow.press}" }),
      r({ component: "button", variant: "soft", state: "hover" }, { bg: "#ffffff" }),
      r({ component: "button", variant: "soft", mode: "dark" }, { bg: D.sand, color: D.text }),
      r({ component: "button", variant: "soft", state: "hover", mode: "dark" }, { bg: D.sand2 }),
      r({ component: "button", variant: "outline" }, { bg: "transparent", color: "inherit", borderColor: "currentColor", shadow: "none" }),
      r({ component: "button", variant: "outline", state: "hover" }, { bg: "rgba(127, 127, 127, 0.16)", borderColor: "currentColor" }),
      r({ component: "button", variant: "ghost", state: "hover" }, { bg: "{color.surface-sunken}" }),
      r({ component: "button", variant: "danger" }, { bg: ALERT, color: "#ffffff", shadow: "none", fontSize: "{text.base}" }),
      r({ component: "button", variant: "danger", state: "hover" }, { brightness: 1, bg: "color-mix(in oklab, #b3261e 86%, #000)" }),
      r({ component: "button", variant: "link" }, { color: "{color.link}", minHeight: "44px", paddingX: 0, paddingY: 0, fontWeight: 500, fontSize: "{text.lg}", textDecorationColor: "currentColor", shadow: "none" }),
      r({ component: "button", size: "sm" }, { minHeight: "40px", paddingX: "20px", paddingY: "8px", fontSize: fs(15, 14) }),
      r({ component: "button", size: "lg" }, { minHeight: "64px", paddingX: "42px", paddingY: "14px", fontFamily: "{font.display}", fontSize: fs(24, 22), lineHeight: 1.2, letterSpacing: track(-0.012), shadow: "none" }),
      r({ component: "button", size: "lg", state: "active" }, { shadow: "none" }),
      // The one huge button of the closing floor.
      r({ component: "button", size: "huge" }, { minHeight: "clamp(110px, 60px + 8.9vw, 188px)", paddingX: "clamp(36px, 24px + 3vw, 66px)", paddingY: "22px", fontFamily: "{font.display}", fontSize: `calc(clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem) * (1 - ${FA} * 0.2))`, lineHeight: 1, letterSpacing: track(-0.027), radius: "100px", shadow: "{shadow.4}", transitionDuration: "250ms" }),
      r({ component: "button", size: "huge", state: "hover" }, { scale: 1.02, bg: "{color.accent}" }),
      r({ component: "button", size: "huge", state: "active" }, { translateY: 0, shadow: "{shadow.4}" }),
      r({ component: "iconButton" }, { radius: "999px", color: "{color.text}", width: "{size.control-md}", height: "{size.control-md}" }),
      r({ component: "iconButton", variant: "soft" }, { bg: "{color.surface-sunken}", color: "{color.text}" }),
      r({ component: "iconButton", variant: "soft", state: "hover" }, { bg: SAND2 }),
      r({ component: "iconButton", variant: "outline" }, { bg: "{color.surface-sunken}", borderColor: "transparent" }),

      /* ---------- chips, tabs, badges: sand pills, chosen = ink with a white dot ---------- */
      r({ component: "chip" }, { height: "48px", paddingLeft: "24px", paddingRight: "24px", gap: "9px", radius: "999px", borderWidth: 0, bg: "{color.surface-sunken}", color: "{color.text}", fontFamily: "{font.display}", fontSize: fs(18, 17), fontWeight: 700, letterSpacing: track(-0.012), transitionDuration: "{duration.base}" }),
      r({ component: "chip", state: "hover" }, { bg: SAND2 }),
      r({ component: "chip", state: "hover", mode: "dark" }, { bg: D.sand2 }),
      r({ component: "chip", state: "selected" }, { bg: "{color.surface-inverse}", color: "{color.text-inverse}" }),
      r({ component: "chip", size: "sm" }, { height: "40px", paddingLeft: "18px", paddingRight: "18px", fontSize: "{text.sm}" }),
      r({ component: "tabs", variant: "pill", part: "list" }, { bg: "transparent", padding: 0, gap: "16px", alignSelf: "center", flexWrap: "wrap", justifyContent: "center", overflowX: "visible" }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "48px", paddingX: "24px", gap: "9px", bg: "{color.surface-sunken}", color: "{color.text}", fontFamily: "{font.display}", fontSize: fs(18, 17), fontWeight: 700, letterSpacing: track(-0.012) }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "hover" }, { bg: SAND2, color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "hover", mode: "dark" }, { bg: D.sand2 }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { bg: "{color.surface-inverse}", color: "{color.text-inverse}", beforeContent: '"●"', beforeColor: "{color.text-inverse}" }),
      r({ component: "tabs", variant: "pill", part: "indicator" }, { display: "none" }),
      r({ component: "tabs", part: "panel" }, { paddingTop: "24px", enterEffect: "fade", enterDuration: 300 }),
      r({ component: "badge" }, { height: "26px", paddingX: "10px", fontSize: "{text.xs}", fontWeight: 700, borderWidth: 0, bg: "#ffffff", color: "{color.accent-text}", gap: "6px" }),
      r({ component: "badge", variant: "neutral" }, { bg: "{color.surface-sunken}", color: "{color.text-muted}" }),
      r({ component: "badge", variant: "neutral", mode: "dark" }, { bg: D.sand2 }),
      r({ component: "badge", variant: "accent" }, { bg: "{color.surface}", color: "{color.accent-text}" }),
      r({ component: "badge", variant: "success" }, { bg: "{color.success-soft}", color: "{color.success-text}" }),
      r({ component: "badge", variant: "outline" }, { height: "auto", minHeight: "56px", paddingX: "20px", paddingY: "8px", borderWidth: "2px", borderColor: "currentColor", bg: "transparent", color: "inherit", fontSize: "1.1875rem", gap: "12px" }),
      r({ component: "badge", variant: "inverse" }, { bg: "{color.surface-inverse}", color: "{color.text-inverse}" }),

      /* ---------- cards: quiet sand without a border; lines only on doors, options and list cards ---------- */
      r({ component: "card" }, { bg: "{color.surface-sunken}", borderWidth: 0, shadow: "none", radius: "{radius.card}", "--n-card-pad": "clamp(24px, 1rem + 2vw, 48px)", transitionDuration: "{duration.base}", overflow: "hidden" }),
      r({ component: "card", part: "title" }, { fontSize: "{text.lg}", fontWeight: 700, lineHeight: "{leading.snug}", letterSpacing: track(-0.01) }),
      r({ component: "card", part: "description" }, { fontSize: "{text.sm}", color: "{color.text-muted}" }),
      r({ component: "card", part: "body" }, { fontSize: "{text.sm}", color: "{color.text-muted}" }),
      r({ component: "card", part: "footer" }, { borderTopWidth: 0 }),
      // Door / list card: 2px line, 8px corners, label 24px regular.
      r({ component: "card", variant: "outline" }, { bg: "{color.bg}", borderWidth: "2px", borderStyle: "solid", borderColor: "{color.border}", radius: "8px", shadow: "none", "--n-card-pad": "20px" }),
      r({ component: "card", variant: "outline", state: "hover" }, { borderColor: "{color.text-subtle}" }),
      r({ component: "card", variant: "outline", part: "header" }, { alignItems: "center", minHeight: "74px", paddingTop: "8px", paddingBottom: "8px", "padding-inline-start": "22px", "padding-inline-end": "18px" }),
      r({ component: "card", variant: "outline", part: "title" }, { fontFamily: "{font.body}", fontSize: `calc(clamp(1.25rem, 1.05rem + 0.6vw, 1.5rem) * (1 - ${FA} * 0.08))`, fontWeight: 400, letterSpacing: track(-0.03), lineHeight: lead(1.2, 1.55) }),
      r({ component: "card", variant: "outline", part: "action" }, { display: "flex", alignItems: "center", gap: "16px" }),
      r({ component: "card", variant: "sunk" }, { bg: "{color.surface-sunken}", borderWidth: 0 }),
      r({ component: "card", variant: "ghost" }, { bg: "transparent" }),
      r({ component: "card", variant: "inverse" }, { bg: K.deep, ...onDark }),
      r({ component: "card", variant: "raised" }, { bg: "{color.surface-sunken}" }),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, shadow: "none", bg: SAND2 }),
      r({ component: "card", state: "selected" }, { bg: INK2, color: "#ffffff", borderColor: INK2, shadow: "none", "--n-color-text": "#ffffff", "--n-color-text-muted": "#e9e4e1" }),
      // Colour panels and posters (custom variants; other styles render them as plain cards).
      ...CARD_TONES.flatMap(([v, c, on]) => [r({ component: "card", variant: v }, { bg: c, ...on, borderWidth: 0 })]),
      r({ component: "card", variant: "sky" }, { gradient: lin(180, [K.skyA, 0], [K.skyB, 100]), bg: K.skyA, ...onDark, textAlign: "center" }),
      r({ component: "card", variant: "orange" }, { gradient: posterFade(K.c4d) }),
      r({ component: "card", variant: "green" }, { gradient: posterFade(K.c6d) }),
      r({ component: "card", variant: "navy" }, { gradient: posterFade(K.c1d) }),
      r({ component: "card", variant: "inverse" }, { gradient: posterFade(K.deep) }),

      /* ---------- quiet promise cards (the skill's .say) ---------- */
      r({ component: "quote" }, { borderLeftWidth: 0, paddingLeft: 0 }),
      r({ component: "quote", part: "text" }, { fontFamily: "{font.body}", fontSize: fs(24, 22), lineHeight: lead(1.3, 1.85), letterSpacing: 0 }),
      r({ component: "quote", variant: "card" }, { borderWidth: 0, bg: "{color.surface-sunken}", radius: "{radius.card}", paddingTop: "clamp(32px, 1.5rem + 1.6vw, 50px)", paddingBottom: "clamp(32px, 1.5rem + 1.6vw, 46px)", "padding-inline-start": "clamp(28px, 1.4rem + 1.8vw, 48px)", "padding-inline-end": "clamp(24px, 1.2rem + 1.4vw, 40px)", minHeight: "clamp(280px, 180px + 17vw, 426px)", justifyContent: "space-between", gap: "36px" }),
      r({ component: "quote", variant: "card", part: "text" }, { fontSize: fs(24, 22) }),
      r({ component: "quote", part: "cite" }, { fontSize: "{text.sm}", color: "{color.text-muted}" }),

      /* ---------- emergency notice: sand, red icon and red button, never animated ---------- */
      r({ component: "alert" }, { radius: "12px", borderWidth: 0, paddingY: "14px", paddingX: "22px", gap: "14px 18px", alignItems: "center", flexWrap: "wrap", bg: "{color.surface-sunken}" }),
      r({ component: "alert", part: "icon" }, { iconSize: "44px", marginTop: 0 }),
      r({ component: "alert", part: "content" }, { flex: "1 1 200px", gap: "2px" }),
      r({ component: "alert", part: "action" }, { flex: "1 1 100%" }),
      r({ component: "alert", part: "action", bp: "md" }, { flex: "0 0 auto" }),
      r({ component: "alert", part: "title" }, { fontFamily: "{font.display}", fontSize: fs(20, 19), fontWeight: 700, letterSpacing: track(-0.012), lineHeight: lead(1.25, 1.5) }),
      r({ component: "alert", part: "description" }, { fontSize: fs(17, 16), color: "{color.text}", lineHeight: lead(1.45, 1.75) }),
      r({ component: "alert", variant: "danger" }, { bg: "{color.surface-sunken}" }),
      r({ component: "alert", variant: "danger", part: "icon" }, { color: ALERT }),
      r({ component: "alert", variant: "danger", part: "icon", mode: "dark" }, { color: "#ff8a7d" }),

      /* ---------- questions: 24px rows on 1px rules, a plus that turns into a minus ---------- */
      r({ component: "accordion" }, { borderTopWidth: 0 }),
      r({ component: "accordion", part: "item" }, { borderBottomWidth: "1px", borderColor: RULE }),
      r({ component: "accordion", part: "item", mode: "dark" }, { borderColor: "#4d4642" }),
      r({ component: "accordion", part: "trigger" }, { minHeight: "80px", paddingY: "20px", fontSize: fs(24, 22), fontWeight: 400, lineHeight: lead(1.3, 1.55), letterSpacing: 0, gap: "24px" }),
      r({ component: "accordion", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "accordion", part: "icon" }, { color: "{color.text}", iconSize: "20px" }),
      r({ component: "accordion", part: "content" }, { fontSize: "{text.lg}", color: "{color.text}", lineHeight: "{leading.normal}" }),
      r({ component: "accordion", part: "inner" }, { paddingBottom: "30px", "padding-inline-end": "56px", maxWidth: "none" }),

      /* ---------- facts, lists, pictures ---------- */
      r({ component: "stat" }, { alignItems: "center", textAlign: "center", gap: "14px" }),
      r({ component: "stat", variant: "card" }, { bg: "transparent", borderWidth: 0, shadow: "none", padding: 0 }),
      r({ component: "stat", part: "value" }, { order: -1, minHeight: "62px", display: "grid", placeItems: "center", fontSize: fs(56, 52), fontWeight: 700, letterSpacing: track(-0.027), lineHeight: 1.1, color: "inherit" }),
      r({ component: "stat", part: "label" }, { fontFamily: "{font.display}", fontSize: fs(19, 18), fontWeight: 700, letterSpacing: track(-0.012), color: "inherit", lineHeight: lead(1.25, 1.5) }),
      r({ component: "dataList", part: "item" }, { paddingY: "14px", borderBottomWidth: "1px", borderColor: RULE, fontSize: "{text.base}" }),
      r({ component: "dataList", part: "item", mode: "dark" }, { borderColor: "#4d4642" }),
      r({ component: "dataList", part: "label" }, { color: "{color.text}" }),
      r({ component: "dataList", part: "value" }, { fontWeight: 400, color: "{color.text}", textAlign: "start" }),
      r({ component: "media" }, { radius: "12px", bg: "{color.surface-sunken}" }),
      r({ component: "media", variant: "rounded" }, { radius: "{radius.card}" }),
      // Transparent artwork (scenes, objects): no frame, no zoom.
      r({ component: "media", variant: "art" }, { radius: 0, bg: "transparent", overflow: "visible", aspectRatio: "auto" }),
      r({ component: "media", variant: "art", part: "image" }, { objectFit: "contain", height: "auto" }),
      r({ component: "media", state: "hover", part: "image" }, { scale: 1 }),
      r({ component: "avatar" }, { borderWidth: 0, bg: "transparent" }),
      r({ component: "avatar", size: "xl" }, { size: "88px" }),

      /* ---------- forms: 62px fields, 1.5px #8d8793 line, 8px corners ---------- */
      r({ component: "input", part: "control" }, { minHeight: "62px", borderWidth: "1.5px", borderColor: "{color.border-strong}", radius: "8px", fontSize: "{text.base}", bg: "{color.bg}" }),
      r({ component: "input", part: "control", state: "focus" }, { borderColor: "{color.text}" }),
      r({ component: "select", part: "trigger" }, { minHeight: "62px", borderWidth: "1.5px", borderColor: "{color.border-strong}", radius: "8px", fontSize: "{text.base}" }),
      r({ component: "segmented", part: "item", state: "selected" }, { bg: "{color.surface-inverse}", color: "{color.text-inverse}" }),

      /* ---------- footer: sand, quiet columns, ink-2 base line across the page ---------- */
      r({ component: "footer" }, { bg: "{color.surface-sunken}", borderTopWidth: 0, paddingTop: "36px", paddingBottom: 0, fontSize: "{text.sm}" }),
      r({ component: "footer", part: "inner" }, { maxWidth: "calc(1160px + 2 * var(--n-size-gutter))", rowGap: "36px" }),
      r({ component: "footer", part: "inner", bp: "md" }, { gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 4fr)" }),
      r({ component: "footer", part: "brand" }, { fontSize: "{text.xs}", color: "{color.text-subtle}", gap: "8px" }),
      r({ component: "footer", part: "columns" }, { gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: "32px" }),
      r({ component: "footer", part: "column" }, { gap: "0px" }),
      r({ component: "footer", part: "title" }, { fontFamily: "{font.display}", fontSize: fs(24, 21), fontWeight: 700, letterSpacing: track(-0.025), lineHeight: 1.33, color: "{color.text-muted}", marginBottom: "14px" }),
      r({ component: "footer", part: "link" }, { fontSize: "{text.xs}", color: "{color.text-subtle}", minHeight: "28px", display: "inline-flex", alignItems: "center" }),
      r({ component: "footer", part: "link", state: "hover" }, { textDecorationLine: "underline" }),
      r({ component: "footer", part: "bottom" }, { marginTop: "8px", paddingY: "18px", borderTopWidth: 0, bg: INK2, color: "#ffffff", fontSize: "{text.xs}", alignItems: "center", shadow: sh([0, 0, 0, 2000, INK2]), clipPath: "inset(0 -100vmax)" }),
      r({ component: "footer", part: "legal" }, { gap: "24px", flexWrap: "wrap" }),

      /* ---------- overlays ---------- */
      r({ component: "dialog", part: "panel" }, { radius: "16px", borderWidth: 0 }),
      r({ component: "drawer", part: "panel" }, { borderWidth: 0 }),
      r({ component: "tooltip" }, { radius: "8px" }),
    ],
    components: {
      card: { variants: ["pink", "field", "blue", "orange", "green", "navy", "sky"] },
      media: { variants: ["art"] },
      button: { sizes: ["huge"] },
    },
    guide: {
      feel: "Warm, kind and organised: a white page with lots of air (128px between sections), very large tight bold headlines in one friendly grotesk, and colour that comes as whole floors and big flat panels, never as small tinted boxes. Strong colour appears in three places only (strip and hero, one or two panels in the middle, the closing floor) with white between them; quiet things sit on sand cards without borders. Selected things are ink black, red is only for emergencies and errors.",
      product: "",
      packs: [],
      rules: [
        { id: "care-1", kind: "do", text: "Use the accent only for the main action, the active step and one big panel; the phone number stands beside it as a soft (sand) button." },
        { id: "care-2", kind: "do", text: "Let colour floors meet only in one shallow arc (Section accent size lg); every other shape is a straight rounded rectangle: 8px doors, 12px pictures, 16px cards and panels, pill buttons." },
        { id: "care-3", kind: "do", text: "Show the emergency notice (Alert danger, with the country's number) on every page, above the third section on home; never animate, collapse or decorate it." },
        { id: "care-4", kind: "do", text: "Keep section titles centred (except in splits, steps and lists), sentence case, no full stop, two lines at most, in the measured steps 80, 64, 48, 40, 32." },
        { id: "care-5", kind: "do", text: "Use flat geometric drawings with no faces and no outlines; faceless stand-ins for staff until real photos with consent arrive." },
        { id: "care-6", kind: "dont", text: "No borders on sand cards, no shadows other than the hard 0 2px 0 under buttons (the huge closing button alone gets a soft one), no glass, no gradient text." },
        { id: "care-7", kind: "dont", text: "No invented reviews, success rates, awards, insurers or licence numbers; write promises the clinic makes and leave missing facts as visible placeholders." },
        { id: "care-8", kind: "dont", text: "At most one ribbon and one huge button per page; nothing loops, motion stops by itself." },
        { id: "care-9", kind: "do", text: "Persian: Vazirmatn, letter-spacing 0, taller lines, Persian digits, toman, Jalali dates and Saturday-first weeks, emergency number 115." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);

import { createSystem, r } from "../../system";
import type { Props } from "../../types";

/* ------------------------------------------------------------------ *
 * Nightglass: made from the raycast-design skill (~/.claude/skills/raycast-design).
 * Style reference: Raycast.
 *
 * Landing only and dark-first: a #07080a canvas, a floating 76px glass bar
 * 16px from the top, one directional light (the "bloom" horizon, drawn with
 * gradients) at the top of the hero and echoed small on the footer line,
 * light-grey keycap buttons with a white top line, dark moat and faint halo,
 * dark glass secondary buttons, Inter at 500 with headline sheens, cards with
 * a 6% hairline and a 1px inner top highlight, mono for prices, very large
 * quiet gaps. The skill has no dashboard, so the app shell simply inherits
 * the same surfaces (sunken sidebar, hairline cards, keycap main button).
 * Light mode is derived: pale paper, ink type, dark keycaps, same shapes.
 * ------------------------------------------------------------------ */

type Pair = [string, string];
function colors(map: Record<string, Pair>): { tokens: Props; dark: Props } {
  const tokens: Props = {};
  const dark: Props = {};
  for (const [k, [l, d]] of Object.entries(map)) {
    tokens[`color.${k}`] = l;
    dark[`color.${k}`] = d;
  }
  return { tokens, dark };
}
const bz = (p: [number, number, number, number]) => ({ kind: "easing" as const, type: "bezier" as const, p });

const ACCENT = "#ff8a3d";
const COOL = "color-mix(in oklab, #ff8a3d 20%, #7ab8ff)";

/* [light (derived), dark (native)] */
const c = colors({
  bg: ["#f4f4f5", "#07080a"],
  surface: ["#ffffff", "#111214"],
  "surface-raised": ["#ffffff", "#1b1c1e"],
  "surface-sunken": ["#ebebed", "#0c0d0f"],
  "surface-inverse": ["#111214", "#e6e6e6"],
  overlay: ["rgb(12 13 15 / 0.35)", "rgb(0 0 0 / 0.7)"],
  text: ["#0c0d0f", "#ffffff"],
  "text-muted": ["#55565a", "#9c9c9d"],
  "text-subtle": ["#6a6b6e", "#808182"],
  "text-inverse": ["#ffffff", "#0c0d0f"],
  "text-on-accent": ["#1a0e05", "#1a0e05"],
  border: ["rgb(12 13 15 / 0.09)", "rgb(255 255 255 / 0.06)"],
  "border-strong": ["rgb(12 13 15 / 0.22)", "#2f3031"],
  "border-subtle": ["rgb(12 13 15 / 0.06)", "#1b1c1e"],
  accent: ["color-mix(in oklab, #ff8a3d 82%, black)", ACCENT],
  "accent-hover": ["color-mix(in oklab, #ff8a3d 72%, black)", "color-mix(in oklab, #ff8a3d 85%, white)"],
  "accent-soft": ["color-mix(in srgb, #ff8a3d 14%, transparent)", "color-mix(in srgb, #ff8a3d 15%, transparent)"],
  "accent-text": ["color-mix(in oklab, #ff8a3d 62%, black)", ACCENT],
  success: ["#1f9d55", "#59d499"],
  "success-soft": ["rgb(31 157 85 / 0.12)", "rgb(89 212 153 / 0.14)"],
  "success-text": ["#16743f", "#59d499"],
  danger: ["#d6343a", "#ff6363"],
  "danger-soft": ["rgb(214 52 58 / 0.1)", "rgb(255 99 99 / 0.15)"],
  "danger-text": ["#b42a2f", "#ff8585"],
  info: ["#2f6fd6", COOL],
  "info-soft": ["rgb(47 111 214 / 0.1)", "color-mix(in srgb, #7ab8ff 15%, transparent)"],
  "info-text": ["#2559ad", "#9ccaff"],
  warning: ["#b7791f", "#ffc531"],
  focus: ["color-mix(in oklab, #ff8a3d 82%, black)", ACCENT],
  selection: ["color-mix(in srgb, #ff8a3d 22%, transparent)", "color-mix(in srgb, #ff8a3d 30%, transparent)"],
  link: ["#0c0d0f", "#ffffff"],
  shadow: ["#0c0d0f", "#000000"],
  "chart-1": ["color-mix(in oklab, #ff8a3d 82%, black)", ACCENT],
  "chart-2": ["#9c9c9d", "#6a6b6c"],
  "chart-3": ["#2f6fd6", COOL],
  "chart-4": ["#7d3fd0", "color-mix(in oklab, #ff8a3d 30%, #8b5cf6)"],
  "chart-5": ["#1f9d55", "#59d499"],
  "chart-6": ["#c9c9cc", "#2f3031"],
});

const SANS = "var(--font-inter), var(--font-vazirmatn), system-ui, sans-serif";
const MONO = "var(--font-geist-mono), ui-monospace, monospace";
const LABEL = "var(--font-jetbrains), ui-monospace, monospace";

/* Light keycap: pale key, white top line, dark bottom line, 2px moat and a faint halo. */
const KEYCAP: Props = {
  bg: "var(--ng-key)",
  color: "var(--ng-key-fg)",
  borderColor: "transparent",
  shadow: "0 0 0 2px var(--ng-moat), 0 0 14px var(--ng-halo), inset 0 -1px 0.4px rgb(0 0 0 / 0.2), inset 0 1px 0.4px var(--ng-key-top)",
};
const GLASS: Props = {
  bg: "transparent",
  gradient: { kind: "gradient", type: "linear", angle: 180, stops: [{ color: "var(--ng-glass-a)", pos: 0 }, { color: "var(--ng-glass-b)", pos: 100 }] },
  color: "{color.text}",
  borderColor: "transparent",
  shadow: "inset 0 1px 0 rgb(255 255 255 / 0.05), 0 0 0 1px var(--ng-glass-ring), inset 0 -1px 0 rgb(0 0 0 / 0.2)",
};
/* Card surface: 137deg gradient, 6% hairline, 1px inner top highlight. */
const CARD: Props = {
  bg: "transparent",
  gradient: { kind: "gradient", type: "linear", angle: 137, stops: [{ color: "var(--ng-s2)", pos: 5 }, { color: "var(--ng-s1)", pos: 76 }] },
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "{color.border}",
  shadow: "inset 0 1px 0 var(--ng-top)",
};
/* The bloom: a lit horizon rising at the bottom of the hero, crisp on top, grainy falloff below. */
const BLOOM = "radial-gradient(max(1400px, 95%) 560px at 50% calc(100% + 100px), transparent 50%, color-mix(in oklab, #ff8a3d 10%, transparent) 54.5%, color-mix(in oklab, #ff8a3d 55%, transparent) 58.2%, #ff8a3d 59.5%, color-mix(in oklab, #ff8a3d 35%, #fff4e8) 60.4%, color-mix(in oklab, #ff8a3d 28%, transparent) 61.6%, color-mix(in oklab, #7ab8ff 6%, transparent) 64%, transparent 70%)";
const BLOOM_SMALL = "radial-gradient(40% 60% at 50% 0%, color-mix(in oklab, #ff8a3d 22%, transparent) 0%, transparent 70%)";

export const nightglass = createSystem(
  {
    id: "nightglass",
    name: "Nightglass",
    description: "A dark, precise look: near-black canvas, a floating glass bar, one grainy directional light from a single accent, light-grey keycap buttons, two-tone medium-weight headings, hairline cards with a lit top edge and very large quiet gaps.",
    tags: ["preset", "saas", "premium", "dark-first", "landing"],
  },
  {
    tokens: {
      ...c.tokens,
      "font.display": SANS,
      "font.heading": SANS,
      "font.body": SANS,
      "font.mono": MONO,
      "type.label-font": LABEL,
      "type.label-case": "uppercase",
      "type.heading-stretch": 100,
      "type.measure": "43.75rem",
      "weight.regular": 400,
      "weight.medium": 500,
      "weight.semibold": 600,
      "weight.bold": 700,
      "weight.heading": 600,
      "text.xs": "0.75rem",
      "text.sm": "0.875rem",
      "text.base": "1rem",
      "text.lg": "1.125rem",
      "text.xl": "1.25rem",
      "text.2xl": "1.5rem",
      "text.3xl": "clamp(1.75rem, 1.4rem + 1vw, 2rem)",
      "text.4xl": "clamp(2.25rem, 1.6rem + 2vw, 3rem)",
      "text.5xl": "clamp(2.5rem, 1.6rem + 3vw, 4rem)",
      "text.display": "clamp(2.75rem, 1.4rem + 4.4vw, 4.5rem)",
      "leading.tight": 1.1,
      "leading.snug": 1.21,
      "leading.normal": 1.6,
      "leading.relaxed": 1.6,
      "tracking.tighter": "-0.02em",
      "tracking.tight": "-0.01em",
      "tracking.normal": "0.0125em",
      "tracking.wide": "0.05em",
      "tracking.caps": "0.12em",
      "radius.base": "8px",
      "radius.control": "8px",
      "radius.input": "8px",
      "radius.card": "12px",
      "radius.overlay": "16px",
      "radius.badge": "6px",
      "size.container": "75.25rem",
      "size.container-narrow": "43.75rem",
      "size.gutter": "24px",
      "size.section": "clamp(6rem, 11vw, 10.5rem)",
      "size.control-xs": "28px",
      "size.control-sm": "32px",
      "size.control-md": "36px",
      "size.control-lg": "40px",
      "shadow.1": "inset 0 1px 0 rgb(255 255 255 / 0.6), 0 1px 2px rgb(12 13 15 / 0.06)",
      "shadow.2": "0 0 0 1px rgb(12 13 15 / 0.04), 0 8px 24px -8px rgb(12 13 15 / 0.14)",
      "shadow.3": "0 0 40px 20px rgb(12 13 15 / 0.04), 0 12px 32px -8px rgb(12 13 15 / 0.18)",
      "shadow.4": "0 24px 48px -12px rgb(12 13 15 / 0.24)",
      "shadow.press": "none",
      "shadow.halo": "0 0 0 3px color-mix(in srgb, var(--n-color-accent) 25%, transparent)",
      "duration.instant": 60,
      "duration.fast": 150,
      "duration.base": 150,
      "duration.slow": 300,
      "duration.slower": 600,
      "easing.standard": bz([0.25, 0.1, 0.25, 1]),
      "motion.page-effect": "fade",
      "motion.page-duration": 250,
      "focus.width": "2px",
      "focus.offset": "3px",
    },
    dark: {
      ...c.dark,
      "shadow.1": "inset 0 1px 0 rgb(255 255 255 / 0.1)",
      "shadow.2": "inset 0 1px 0 rgb(255 255 255 / 0.1), 0 0 20px 3px rgb(48 48 48 / 0.1)",
      "shadow.3": "0 0 40px 20px rgb(39 39 41 / 0.1), 0 0 20px 3px rgb(48 48 48 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.1)",
      "shadow.4": "0 24px 48px -12px rgb(0 0 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.1)",
    },
    rules: [
      r({}, {
        fontFamily: SANS,
        fontWeight: 500,
        letterSpacing: "0.2px",
        "-webkit-font-smoothing": "antialiased",
        "--ng-key": "#2f3031",
        "--ng-key-h": "#111214",
        "--ng-key-fg": "#ffffff",
        "--ng-key-top": "rgb(255 255 255 / 0.25)",
        "--ng-moat": "rgb(12 13 15 / 0.08)",
        "--ng-halo": "rgb(12 13 15 / 0.08)",
        "--ng-glass-a": "rgb(12 13 15 / 0.02)",
        "--ng-glass-b": "rgb(12 13 15 / 0.06)",
        "--ng-glass-ring": "rgb(12 13 15 / 0.16)",
        "--ng-s1": "#fbfbfb",
        "--ng-s2": "#ffffff",
        "--ng-top": "rgb(255 255 255 / 0.9)",
        "--ng-head-2": "#6a6b6e",
        "--ng-text": "var(--n-color-text)",
        "--ng-muted": "var(--n-color-text-muted)",
        "--ng-subtle": "var(--n-color-text-subtle)",
        "--ng-border": "var(--n-color-border)",
        "--ng-surface": "var(--n-color-surface)",
      }),
      r({ mode: "dark" }, {
        "--ng-key": "#e6e6e6",
        "--ng-key-h": "#ffffff",
        "--ng-key-fg": "#2f3031",
        "--ng-key-top": "#ffffff",
        "--ng-moat": "rgb(0 0 0 / 0.5)",
        "--ng-halo": "rgb(255 255 255 / 0.19)",
        "--ng-glass-a": "rgb(255 255 255 / 0.03)",
        "--ng-glass-b": "rgb(255 255 255 / 0.1)",
        "--ng-glass-ring": "rgb(255 255 255 / 0.25)",
        "--ng-s1": "#0c0d0f",
        "--ng-s2": "#111214",
        "--ng-top": "rgb(255 255 255 / 0.1)",
        "--ng-head-2": "#9c9c9d",
      }),

      /* ---------- type: Inter 500/600, sheen on page headlines, two-tone feel via grey leads ---------- */
      r({ component: "heading" }, { letterSpacing: "0" }),
      r({ component: "heading", variant: "display" }, { fontWeight: 700, lineHeight: 1.167, letterSpacing: 0 }),
      r({ component: "heading", variant: "h1" }, {
        fontWeight: 600,
        fontSize: "clamp(2.5rem, 1.9rem + 2vw, 3rem)",
        lineHeight: 1.21,
        letterSpacing: 0,
        gradient: { kind: "gradient", type: "linear", angle: 90, stops: [{ color: "color-mix(in oklab, var(--n-color-text) 72%, transparent)", pos: 0 }, { color: "{color.text}", pos: 50 }, { color: "color-mix(in oklab, var(--n-color-text) 73%, transparent)", pos: 100 }] },
        backgroundClip: "text",
        "-webkit-text-fill-color": "transparent",
      }),
      r({ component: "heading", variant: "h2" }, { fontWeight: 500, lineHeight: 1.2, letterSpacing: "-0.025em" }),
      r({ component: "heading", variant: "h3" }, { fontWeight: 500, lineHeight: 1.21, letterSpacing: "0.2px" }),
      r({ component: "heading", variant: "h4" }, { fontWeight: 500, lineHeight: 1.2, letterSpacing: "0.2px" }),
      r({ component: "heading", variant: "h5" }, { fontWeight: 500, fontSize: "16px", lineHeight: 1.5, letterSpacing: 0 }),
      r({ component: "heading", variant: "eyebrow" }, { fontFamily: LABEL, fontSize: "12px", fontWeight: 500, letterSpacing: "0.12em", lineHeight: 1.33, color: "{color.accent-text}" }),
      r({ component: "heading", part: "accent" }, { color: "var(--ng-head-2)" }),
      r({ component: "text", variant: "lead" }, { fontSize: "18px", lineHeight: 1.5, fontWeight: 400, color: "color-mix(in oklab, var(--n-color-text) 55%, transparent)" }),
      r({ component: "text", variant: "body" }, { fontWeight: 500, lineHeight: 1.6 }),
      r({ component: "text", variant: "small" }, { fontWeight: 500, lineHeight: 1.5 }),
      r({ component: "text", variant: "mono" }, { fontFamily: MONO }),
      r({ component: "text", variant: "label" }, { fontFamily: LABEL, fontSize: "12px", color: "{color.text-subtle}" }),
      r({ component: "link" }, { textDecorationLine: "none", color: "{color.text-muted}" }),
      r({ component: "link", state: "hover" }, { color: "{color.text}" }),

      /* ---------- floating glass bar: 76px, 16px from the top, r16 ---------- */
      r({ component: "navbar" }, { bg: "transparent", borderBottomWidth: 0, paddingTop: "16px" }),
      r({ component: "navbar", part: "inner" }, {
        height: "76px",
        maxWidth: "1204px",
        width: "calc(100% - 32px)",
        paddingX: "32px",
        radius: "16px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "{color.border}",
        gradient: { kind: "gradient", type: "linear", angle: 137, stops: [{ color: "color-mix(in oklab, var(--ng-s2) 60%, transparent)", pos: 5 }, { color: "color-mix(in oklab, var(--ng-s1) 75%, transparent)", pos: 76 }] },
        backdropBlur: "20px",
        shadow: "inset 0 1px 0 rgb(255 255 255 / 0.15), 0 8px 24px rgb(0 0 0 / 0.25)",
      }),
      r({ component: "navbar", part: "inner", mode: "light" }, { shadow: "inset 0 1px 0 #fff, 0 8px 24px rgb(12 13 15 / 0.08)" }),
      r({ component: "navbar", part: "brand" }, { fontFamily: SANS, fontWeight: 600, fontSize: "16px", letterSpacing: 0 }),
      r({ component: "navbar", part: "nav", bp: "md" }, { marginLeft: "auto", marginRight: "auto", gap: "32px" }),
      r({ component: "navbar", part: "link" }, { fontSize: "14px", fontWeight: 500, color: "{color.text-muted}", paddingX: 0, bg: "transparent" }),
      r({ component: "navbar", part: "link", state: "hover" }, { color: "{color.text}", bg: "transparent" }),
      r({ component: "navbar", part: "link", state: "current" }, { color: "{color.text}", fontWeight: 500 }),
      r({ component: "navbar", part: "actions" }, { gap: "24px" }),

      /* ---------- buttons: keycaps and dark glass, 36px, r8; the accent never fills a button ---------- */
      r({ component: "button" }, { fontWeight: 500, fontSize: "14px", letterSpacing: "0.2px", paddingX: "12px", gap: "8px", transitionProperty: "background-color, color, box-shadow", transitionDuration: 150 }),
      r({ component: "button", state: "active" }, { translateY: 0 }),
      r({ component: "button", size: "lg" }, { fontSize: "14px", paddingX: "16px" }),
      r({ component: "button", size: "sm" }, { fontSize: "14px", paddingX: "12px" }),
      r({ component: "button", size: "xs" }, { fontSize: "12px", paddingX: "8px", radius: "6px" }),
      r({ component: "button", variant: "solid" }, { ...KEYCAP }, "Light keycap"),
      r({ component: "button", variant: "solid", state: "hover" }, { bg: "var(--ng-key-h)" }),
      r({ component: "button", variant: "solid", state: "active" }, { shadow: "0 0 0 2px var(--ng-moat), inset 0 1px 2px rgb(0 0 0 / 0.25)" }),
      r({ component: "button", variant: "ink" }, { ...KEYCAP }),
      r({ component: "button", variant: "outline" }, { ...GLASS }, "Dark glass"),
      r({ component: "button", variant: "outline", state: "hover" }, { gradient: { kind: "gradient", type: "linear", angle: 180, stops: [{ color: "color-mix(in srgb, var(--ng-glass-a) 260%, transparent)", pos: 0 }, { color: "color-mix(in srgb, var(--ng-glass-b) 150%, transparent)", pos: 100 }] }, borderColor: "transparent" }),
      r({ component: "button", variant: "soft" }, { ...GLASS }),
      r({ component: "button", variant: "ghost" }, { color: "{color.text-muted}" }),
      r({ component: "button", variant: "ghost", state: "hover" }, { color: "{color.text}", bg: "transparent" }),
      r({ component: "button", variant: "danger" }, { bg: "color-mix(in srgb, var(--n-color-danger) 16%, transparent)", color: "{color.danger-text}", shadow: "inset 0 0 0 1px color-mix(in srgb, var(--n-color-danger) 30%, transparent)" }),
      r({ component: "button", variant: "link" }, { color: "{color.text-muted}", textDecorationLine: "none" }),
      r({ component: "button", variant: "link", state: "hover" }, { color: "{color.text}" }),
      r({ component: "iconButton" }, { radius: "8px" }),
      r({ component: "iconButton", variant: "outline" }, { ...GLASS }),

      /* ---------- sections: no bands, only space; the light sits at the top of the hero ---------- */
      r({ component: "section", variant: "muted" }, { bg: "transparent" }),
      r({ component: "section", variant: "accent" }, { bg: "transparent" }),
      r({ component: "section", variant: "bordered" }, { borderTopWidth: 0 }),
      r({ component: "section", variant: "inverse" }, {
        bg: "transparent",
        backgroundImage: BLOOM_SMALL,
        backgroundSize: "100% 100%",
        "--n-color-text": "var(--ng-text)",
        "--n-color-text-muted": "var(--ng-muted)",
        "--n-color-text-subtle": "var(--ng-subtle)",
        "--n-color-border": "var(--ng-border)",
        "--n-color-surface": "var(--ng-surface)",
        color: "var(--ng-text)",
      }, "The close stays on the canvas under a small echo of the light"),
      r({ component: "hero" }, {
        backgroundImage: BLOOM,
        backgroundSize: "100% 100%",
        paddingTop: "clamp(6rem, 10vw, 9rem)",
        paddingBottom: "clamp(8rem, 16vw, 15rem)",
      }, "The hero light: a bloom horizon in the accent"),
      r({ component: "hero", mode: "light" }, { backgroundImage: "radial-gradient(max(1400px, 95%) 560px at 50% calc(100% + 100px), transparent 50%, color-mix(in oklab, #ff8a3d 12%, transparent) 54.5%, color-mix(in oklab, #ff8a3d 45%, transparent) 58.2%, color-mix(in oklab, #ff8a3d 80%, white) 59.6%, color-mix(in oklab, #ff8a3d 20%, transparent) 61.6%, transparent 68%)" }),
      r({ component: "hero", part: "title" }, { fontWeight: 600, fontSize: "clamp(2.5rem, 1.5rem + 3.4vw, 4rem)", lineHeight: 1, letterSpacing: "-0.02em" }),
      r({ component: "hero", part: "title", mode: "dark" }, { textShadow: "0 1px 4px rgb(0 0 0 / 0.2), 0 36px 100px rgb(0 0 0 / 0.7)" }),
      r({ component: "hero", part: "lead" }, { fontSize: "18px", lineHeight: 1.5, fontWeight: 400, color: "color-mix(in oklab, var(--n-color-text) 60%, transparent)" }),
      r({ component: "hero", part: "copy" }, { gap: "24px" }),
      r({ component: "hero", part: "actions" }, { gap: "16px" }),
      r({ component: "hero", part: "meta" }, { fontFamily: MONO, fontSize: "12px" }),

      /* ---------- cards: hairline, lit top edge, 137deg gradient ---------- */
      r({ component: "card" }, { ...CARD, "--n-card-pad": "var(--n-space-8)" }),
      r({ component: "card", variant: "raised" }, { shadow: "{shadow.3}" }),
      r({ component: "card", variant: "outline" }, { ...CARD }),
      r({ component: "card", state: "selected" }, {
        gradient: { kind: "gradient", type: "linear", angle: 137, stops: [{ color: "var(--ng-plan-a, #222326)", pos: 5 }, { color: "var(--ng-plan-b, #151619)", pos: 76 }] },
        borderColor: "{color.border-strong}",
        radius: "16px",
        shadow: "inset 0 1px 0 var(--ng-top), 0 0 40px 20px rgb(39 39 41 / 0.1)",
      }, "The middle plan is lighter"),
      r({ component: "card", state: "selected", mode: "light" }, { "--ng-plan-a": "#ffffff", "--ng-plan-b": "#f6f6f7", shadow: "inset 0 1px 0 #fff, 0 12px 32px -8px rgb(12 13 15 / 0.16)" }),
      r({ component: "card", variant: "interactive", state: "hover" }, { translateY: 0, borderColor: "{color.border-strong}" }),
      r({ component: "card", part: "eyebrow" }, { fontFamily: LABEL, fontSize: "12px", letterSpacing: "0.12em", color: "{color.text-subtle}" }),
      r({ component: "card", part: "title" }, { fontSize: "20px", fontWeight: 600, letterSpacing: 0, lineHeight: 1.2 }),
      r({ component: "card", part: "description" }, { fontSize: "14px", lineHeight: 1.5 }),
      r({ component: "card", part: "body" }, { fontSize: "14px", lineHeight: 1.5 }),

      r({ component: "feature", variant: "card" }, { radius: "30px", padding: "24px", bg: "color-mix(in oklab, var(--n-color-text) 2%, transparent)", borderWidth: 0, shadow: "inset 0 0 0 1px color-mix(in oklab, var(--n-color-text) 8%, transparent)" }, "Bento cell"),
      r({ component: "feature", variant: "card", state: "hover" }, { translateY: 0 }),
      r({ component: "feature", part: "icon" }, { size: "36px", radius: "10px", bg: "{color.surface-raised}", color: "{color.text}", iconSize: "18px", shadow: "inset 0 1px 0 var(--ng-top), 0 0 0 1px var(--n-color-border)" }),
      r({ component: "feature", part: "title" }, { fontSize: "16px", fontWeight: 500, letterSpacing: 0, lineHeight: 1.5 }),
      r({ component: "feature", part: "text" }, { fontSize: "15px", lineHeight: 1.47, fontWeight: 400, color: "color-mix(in oklab, var(--n-color-text) 45%, transparent)" }),
      r({ component: "box", variant: "surface" }, { ...CARD }),
      r({ component: "box", variant: "raised" }, { ...CARD, shadow: "{shadow.3}" }),

      /* ---------- figures: prices big, units in mono ---------- */
      r({ component: "stat", part: "value" }, { fontWeight: 600, letterSpacing: "0.3px" }),
      r({ component: "stat", part: "label" }, { fontSize: "12px", color: "{color.text-subtle}" }),
      r({ component: "stat", variant: "card" }, { ...CARD }),
      r({ component: "price", part: "amount" }, { fontWeight: 600, letterSpacing: "0.3px" }),
      r({ component: "price", variant: "large", part: "amount" }, { fontSize: "clamp(2.75rem, 2rem + 2vw, 4rem)" }),
      r({ component: "price", part: "period" }, { fontFamily: MONO, fontSize: "14px", letterSpacing: "0.3px" }),
      r({ component: "price", part: "currency" }, { fontFamily: MONO }),

      /* ---------- tags ---------- */
      r({ component: "badge" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "13px", fontWeight: 500, height: "26px", paddingX: "8px", radius: "6px", bg: "{color.surface-raised}", color: "{color.text}", borderColor: "transparent" }),
      r({ component: "badge", variant: "accent" }, { bg: "{color.surface-raised}", color: "{color.text}", shadow: "inset 0 0 0 1px color-mix(in srgb, var(--n-color-accent) 35%, transparent), 0 0 18px color-mix(in srgb, var(--n-color-accent) 22%, transparent)" }),
      r({ component: "badge", variant: "accent", part: "dot" }, { bg: "{color.accent}" }),
      r({ component: "badge", variant: "success" }, { bg: "{color.success-soft}", color: "{color.success-text}" }),
      r({ component: "badge", variant: "danger" }, { bg: "{color.danger-soft}", color: "{color.danger-text}" }),
      r({ component: "badge", variant: "info" }, { bg: "{color.info-soft}", color: "{color.info-text}" }),
      r({ component: "badge", variant: "warning" }, { bg: "color-mix(in srgb, var(--n-color-warning) 15%, transparent)", color: "{color.warning}" }),
      r({ component: "badge", size: "sm" }, { height: "20px", fontSize: "11px" }),

      /* ---------- segmented and tabs: big pill, selected item lit from its top edge ---------- */
      r({ component: "segmented" }, { height: "62px", padding: "8px", radius: "99px", borderColor: "{color.border}", gradient: { kind: "gradient", type: "linear", angle: 137, stops: [{ color: "var(--ng-s2)", pos: 0 }, { color: "var(--ng-s1)", pos: 100 }] }, shadow: "inset 0 1px 1px rgb(255 255 255 / 0.15)", fontSize: "14px" }),
      r({ component: "segmented", part: "item" }, { minWidth: "120px", paddingX: "16px", radius: "99px", color: "{color.text-muted}" }),
      r({ component: "segmented", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", part: "thumb" }, { top: "8px", bottom: "8px", radius: "99px", borderWidth: 0, borderColor: "transparent", shadow: "none", backgroundImage: "radial-gradient(51% 92% at 51% 8%, var(--ng-seg-a, #5a5a5a), var(--ng-seg-b, #1a1a1a))", backgroundSize: "100% 100%" }),
      r({ component: "segmented", variant: "pill", part: "thumb" }, { backgroundImage: "radial-gradient(51% 92% at 51% 8%, var(--ng-seg-a, #5a5a5a), var(--ng-seg-b, #1a1a1a))", backgroundSize: "100% 100%" }),
      r({ component: "segmented", variant: "pill", part: "item", state: "selected" }, { color: "{color.text}" }),
      r({ component: "segmented", mode: "light" }, { "--ng-seg-a": "#ffffff", "--ng-seg-b": "#e9e9ec", shadow: "inset 0 1px 1px #fff, 0 1px 2px rgb(12 13 15 / 0.06)" }),
      r({ component: "tabs", variant: "pill", part: "list" }, { radius: "99px", padding: "4px", bg: "color-mix(in oklab, var(--n-color-text) 2%, transparent)", shadow: "inset 0 0 0 1px var(--n-color-border)" }),
      r({ component: "tabs", variant: "pill", part: "trigger" }, { height: "30px", paddingX: "12px", fontSize: "14px", color: "{color.text-muted}" }),
      r({ component: "tabs", variant: "pill", part: "trigger", state: "selected" }, { color: "{color.text}" }),
      r({ component: "tabs", variant: "pill", part: "indicator" }, { bg: "color-mix(in oklab, var(--n-color-text) 9%, transparent)", shadow: "inset 0 1px 0 rgb(255 255 255 / 0.06)" }),
      r({ component: "tabs", variant: "line", part: "indicator" }, { bg: "{color.text}" }),

      /* ---------- fields ---------- */
      r({ component: "input", part: "control" }, { bg: "{color.surface-sunken}", borderColor: "color-mix(in oklab, var(--n-color-text) 10%, transparent)", shadow: "inset 0 1px 0 rgb(255 255 255 / 0.04)" }),
      r({ component: "input", part: "control", state: "hover" }, { borderColor: "{color.border-strong}" }),
      r({ component: "input", part: "control", state: "focus" }, { borderColor: "{color.accent}", shadow: "{shadow.halo}" }),
      r({ component: "input", part: "label" }, { fontWeight: 500 }),
      r({ component: "input", part: "optional" }, { fontFamily: MONO, textTransform: "none", letterSpacing: 0 }),
      r({ component: "textarea", part: "control" }, { bg: "{color.surface-sunken}", borderColor: "color-mix(in oklab, var(--n-color-text) 10%, transparent)" }),
      r({ component: "select", part: "trigger" }, { bg: "{color.surface-sunken}", borderColor: "color-mix(in oklab, var(--n-color-text) 10%, transparent)", shadow: "none" }),
      r({ component: "switch", part: "track" }, { bg: "{color.surface-raised}", borderColor: "{color.border-strong}" }),
      r({ component: "switch", part: "thumb" }, { shadow: "inset 0 1px 0 #fff, 0 1px 2px rgb(0 0 0 / 0.4)", bg: "#e6e6e6", borderColor: "transparent" }),
      r({ component: "switch", state: "selected", part: "track" }, { bg: "{color.accent}", borderColor: "{color.accent}" }),

      /* ---------- FAQ: wide rows with dividers fading at both ends ---------- */
      r({ component: "accordion" }, { borderTopWidth: 0 }),
      r({ component: "accordion", part: "item" }, { borderWidth: 0, backgroundImage: "linear-gradient(90deg, transparent, color-mix(in oklab, var(--n-color-text) 12%, transparent), transparent)", backgroundSize: "100% 1px", backgroundPosition: "bottom", backgroundRepeat: "no-repeat" }),
      r({ component: "accordion", part: "trigger" }, { paddingY: "32px", fontSize: "16px", fontWeight: 600, letterSpacing: 0 }),
      r({ component: "accordion", part: "trigger", state: "hover" }, { color: "{color.text}" }),
      r({ component: "accordion", part: "content" }, { fontSize: "16px", lineHeight: 1.6, color: "{color.text-muted}" }),
      r({ component: "accordion", variant: "separated" }, { gap: 0 }),
      r({ component: "accordion", variant: "separated", part: "item" }, { radius: 0, paddingX: 0, bg: "transparent", borderWidth: 0 }),

      /* ---------- quotes, media, table ---------- */
      r({ component: "quote" }, { borderLeftWidth: 0, paddingLeft: 0 }),
      r({ component: "quote", part: "text" }, { fontFamily: SANS, fontWeight: 500, letterSpacing: "0.2px", lineHeight: 1.45 }),
      r({ component: "quote", variant: "card" }, { ...CARD, radius: "20px", padding: "24px" }),
      r({ component: "quote", variant: "card", part: "text" }, { fontSize: "16px", lineHeight: 1.6 }),
      r({ component: "quote", part: "cite" }, { fontSize: "14px" }),
      r({ component: "media" }, { radius: "26px", borderWidth: "1px", borderStyle: "solid", borderColor: "color-mix(in oklab, var(--n-color-text) 12%, transparent)", shadow: "inset 0 1px 0 var(--ng-top)" }),
      r({ component: "media", part: "caption" }, { fontFamily: MONO }),
      r({ component: "avatar" }, { bg: "{color.surface-raised}", borderColor: "{color.border-strong}" }),
      r({ component: "table", variant: "boxed" }, { radius: "16px", bg: "transparent", borderColor: "{color.border-strong}" }),
      r({ component: "table", part: "head" }, { bg: "transparent" }),
      r({ component: "table", part: "th" }, { fontFamily: SANS, textTransform: "none", letterSpacing: 0, fontSize: "14px", fontWeight: 500, color: "{color.text}", paddingY: "24px", paddingX: "16px", borderColor: "var(--ng-cell, #1b1c1e)" }),
      r({ component: "table", part: "td" }, { fontSize: "14px", fontWeight: 500, paddingY: "24px", paddingX: "16px", borderColor: "var(--ng-cell, #1b1c1e)", color: "{color.text-muted}" }),
      r({ component: "table", mode: "light" }, { "--ng-cell": "rgb(12 13 15 / 0.08)" }),
      r({ component: "table", part: "row", state: "hover" }, { bg: "color-mix(in oklab, var(--n-color-text) 2%, transparent)" }),

      /* ---------- footer: the light stands on its top hairline ---------- */
      r({ component: "footer" }, { borderColor: "{color.border}", backgroundImage: BLOOM_SMALL, backgroundSize: "100% 320px", backgroundPosition: "top", paddingTop: "clamp(5rem, 9vw, 8rem)" }),
      r({ component: "footer", part: "title" }, { fontFamily: SANS, fontSize: "14px", textTransform: "none", letterSpacing: 0, color: "{color.text}", fontWeight: 500 }),
      r({ component: "footer", part: "column" }, { gap: "16px" }),
      r({ component: "footer", part: "link" }, { fontSize: "14px", color: "{color.text-muted}" }),
      r({ component: "footer", part: "link", state: "hover" }, { color: "{color.text}" }),
      r({ component: "footer", part: "bottom" }, { borderColor: "{color.border}", fontFamily: MONO }),

      /* ---------- app shell (the skill has no dashboard; keep it on the same surfaces) ---------- */
      r({ component: "appShell", part: "bar" }, { bg: "color-mix(in oklab, var(--n-color-bg) 80%, transparent)", backdropBlur: "20px" }),
      r({ component: "sidebar", variant: "sunken" }, { bg: "{color.surface-sunken}" }),
      r({ component: "sidebar", part: "item", state: "current" }, { bg: "color-mix(in oklab, var(--n-color-text) 10%, transparent)", shadow: "none" }),
      r({ component: "sidebar", part: "sectionLabel" }, { fontFamily: LABEL }),
      r({ component: "dialog", part: "panel" }, { ...CARD, bg: "{color.surface}", radius: "20px" }),
    ],
    guide: {
      feel: "Dark and precise: a near-black canvas, one floating glass bar, one directional grainy light coloured from a single accent at the top of the page with a small echo at the footer, and huge quiet gaps between sections. Buttons are small light-grey keycaps with a white top line and a dark moat, or dark glass; type is Inter at 500 with two-tone headings, and every surface has a hairline plus a lit top edge.",
      product: "",
      packs: [],
      rules: [
        { id: "ng-canvas", kind: "do", text: "Keep the page near-black (#07080a) with no light sections and no full-width coloured bands." },
        { id: "ng-light", kind: "do", text: "One main light per view: the hero light at the top and a small echo at the footer; between them light appears only inside frames and cards." },
        { id: "ng-buttons", kind: "dont", text: "Never fill a button with the accent: buttons are light keycaps or dark glass, 36px high, 8px radius." },
        { id: "ng-heads", kind: "do", text: "Section heads are 20, 24 or 32px at weight 500, two-tone (white then grey) or with an eyebrow, never both." },
        { id: "ng-surfaces", kind: "do", text: "Every surface has a 6% hairline plus a 1px inner top highlight." },
        { id: "ng-gaps", kind: "dont", text: "Do not halve the section padding and do not add dividers: space alone separates sections." },
        { id: "ng-mono", kind: "do", text: "Set prices, dates and notes in mono; eyebrows in a mono uppercase accent." },
        { id: "ng-plans", kind: "do", text: "Join the plans in one frame; the middle plan is lighter and slightly taller and carries the only keycap button." },
      ],
      lessons: "",
      language: "English and Persian (RTL)",
    },
  },
);

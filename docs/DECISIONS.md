# Decisions and assumptions

These are decisions made autonomously while building. Each one is a candidate for push-back.

## Engine
1. **Compile to CSS, never to inline styles.** Rules become one stylesheet (`<style id="normy-engine">`).
   Inline styles would beat the cascade and cost React renders. An edit recompiles in about 6 ms and
   swaps one text node.
2. **`:where()` everywhere, with order as the cascade.** Every rule selector has zero specificity, so
   priority is purely the emission order derived from the cascade score
   (component 1 · variant/size 2 · part 4 · instance 8 · state 16 · breakpoint 32 · mode 64).
   The requested order Global → Component → Variant/size → Part → Instance → State → Breakpoint → Mode
   is therefore exact, not an approximation of CSS specificity.
3. **Recipes are data.** Each component's default look is a list of rules (`engine/components/*.ts`)
   using the same property ids as user rules. A system can override anything, including structure
   (`display`, grid templates, `order`). The starter systems use this to change hero layouts.
4. **Saved systems do not contain recipes.** A system holds tokens and user rules; recipes come from
   the library version. Systems stay small and library fixes reach old systems. Exported CSS is
   always fully compiled.
5. **Composite CSS properties use registered, non-inheriting custom properties**
   (`@property … inherits:false`): the filter functions, backdrop, translate, skew, and the background
   layers (grain, pattern, image, gradient). Rules at different scopes can set `blur` and
   `brightness` independently without clobbering each other or leaking into children.
6. **Springs compile to CSS `linear()`.** The spring is simulated and sampled into a `linear()`
   timing function, which runs over whatever duration is set. That makes a spring usable as a
   transition, an ambient loop or an entrance, at the cost of not being duration-free.
7. **Motion config travels as CSS variables.** A small runtime (`engine/runtime/motion.ts`) reads
   `--n-enter-*`, `--n-fx-*`, `--n-scroll-*` and `--n-b-*`, so motion obeys the same cascade
   (breakpoint and mode included) as colour.
8. **Global scope = tokens + inherited text properties.** Global style properties compile onto
   `html` (font, colour, letter-spacing… and backgrounds, which is how Glass gets its aurora).
9. **Explicit semantic roles, not generated tonal ramps.** Every role has a light and a dark value.
   Ramps hide the decisions that make systems distinctive.
10. **State is expressed through data attributes** on roots or *stateful parts* (tab triggers,
    calendar days, options…). For stateful parts, hover/focus/active bind to the part itself, and
    ambient states (selected, disabled, dragging…) may come from the root or the part. `data-n-force`
    freezes any state for the Studio and the Atlas.
11. **Layout primitives take token steps** (`<Stack gap={4}>`). They travel as inline,
    non-inheriting `--n-l-*` variables that recipes consume, so rules can still override gap,
    columns and so on.
12. **Overlays render a `display: contents` root** inside their portal, with the scrim and panel as
    parts, so rules on the root never style the scrim.
13. **A kebab-case escape hatch:** unknown property keys containing `-` are emitted as raw CSS (e.g.
    `animation-name`, `mask`). It's used sparingly in recipes, is visible in the Analyzer as
    "unknown property" only for camelCase typos, and is a deliberate valve for the long tail.

## Studio
14. **Canvases are iframes.** That is the only way breakpoint overrides (real media queries) render
    truthfully inside a desktop editor, and it isolates the Studio chrome (which runs its own fixed
    "Normy Studio" system) from the system being edited.
15. **Instances need a `nid` prop** (`nid`, not `id`, so DOM ids stay free for accessibility).
    Clicking an element without one selects its component type. The "↑ root" button jumps from a
    picked part to the component root.
16. **Autosave is to localStorage, explicit Save is to disk** (`design-systems/<id>/system.json` plus
    `versions/<timestamp>.json`). The active system is broadcast to every open tab
    (BroadcastChannel), and a boot script paints the cached CSS before hydration.
17. **Before/after compare shows the last saved/loaded version** next to the current draft.
18. **Transient Studio motion controls** (speed, disable-all) affect only the canvas and are never
    saved. The same knobs exist as tokens (`motion.speed`, `motion.enabled`, `motion.reduce`) for
    permanent changes.
19. **Variants and sizes can be invented in the Studio.** They're stored per system in
    `components[type].variants|sizes`, and any component accepts any string as `variant`.

## Library / site
20. **Tailwind was removed.** The showcase, preview pages and Studio are built from Normy components
    plus a token-only Studio stylesheet. Tailwind remains an *export* target.
21. **Fonts** are a fixed bundled set (next/font, `preload: false` except the defaults) so starter
    systems can be typographically distinct without network calls at runtime. The Material-like
    system uses Roboto; that is a choice inside a preset, not the brand.
22. **Charts are hand-written SVG** (line, area, bar, donut, sparkline). Every mark is a part, and the
    curve type is a behaviour property.
23. **Generated art stands in for photography** (`<Media seed>`): radial compositions of the chart
    colour tokens, so imagery re-skins with the system.
24. **`corner-shape` (squircle etc.)** is progressive enhancement. Browsers without it render normal
    rounded corners.
25. **Scroll effects use a JS runtime** (rAF + rect maths) instead of CSS scroll timelines, for
    cross-browser support.
26. **Text-mutating behaviours (typewriter, count-up) start after hydration settles** (load + 700 ms)
    so streamed hydration never sees modified text. Entrance animations use WAAPI only and start
    immediately.
27. **The install command (`pnpm add @normy/ui`) is still a placeholder.** Nothing is published.
28. **Inline styles still appear in a few preview pages** for one-off structural layout (widths
    of filter controls, the auth split). They use tokens only. A follow-up could add
    `width`/`pad` props to the layout primitives and remove the rest.

## Usability overhaul (2026-11-19, after first review)

The first review said the Studio was "built for engineers": every option was visible at once, the
interface was tiny, and nothing could be resized. These decisions answer that review.

29. **The default look is black, white and one blue (OKLCH hue 264).** Registry colour defaults are
    neutral with a faint cool cast. The brown/vermilion palette is gone from the default, the Studio
    chrome and the Hub. Geist / Geist Mono replace Archivo / Plex as default families (both stay
    available). Heading width defaults to 100%.
30. **Progressive disclosure: Style → Edit → Advanced.** The Studio opens on the *Style* panel,
    which has about 10 visual choices (starter, brand colour, neutrals, corners, spacing, type,
    depth, lines, motion). Each choice is a named preset that expands to ordinary tokens for light
    and dark (`components/studio/theme-model.ts`). Presets add no new engine concept, so they stay
    undoable, exportable and fine-tunable ("Fine-tune" opens the exact tokens).
31. **Plain-language scopes in the Edit panel.**
    - Scope is chosen with "Every button / Only one style / Just this one" plus Part pills.
    - The State tabs are Default / Hover / Pressed / Focus… and freeze the preview in that state.
    - Breakpoint, mode and size sit behind "Only on…".
    - Each component first shows about 20 *essential* properties (colour, shape, text, spacing,
      depth, motion). "Show all N properties" and the search reach the rest.
    - **Advanced** is the unchanged full cascade inspector, so nothing was removed.
32. **Clicking a small control selects the whole control.** For buttons, inputs and feedback
    components, a pick on a label or icon targets the root, because that is what people mean. Larger
    blocks keep the clicked part. Advanced mode keeps the exact part.
33. **Layout: one icon rail + one resizable panel + a large canvas.**
    - The panel resizes by drag (280–760 px, double-click resets, arrow keys work) and can be
      hidden.
    - Interface size (Small 14 / Medium 16 / Large 18 px root) scales all chrome because chrome is
      in rem.
    - Both settings persist in localStorage (`normy:studio-ui`).
34. **Canvas dock instead of toolbars.** A floating Select / Interact / Replay dock sits on the
    canvas and shows what is being edited in words. Rarely used switches (motion speed, frozen
    states, interface size) live in the ⋯ menu and the command palette.
35. **What an edit touches is shown on the page.** The canvas outlines every element the current
    scope affects (dashed) and labels the first one ("Every button · Hover"). The outlines follow
    scroll.
36. **First run shows a "pick a starting point" dialog** with live thumbnails of every starter.
    It does not show again once dismissed, and "Welcome & tips" reopens it.
37. **The Hub is a product landing page** (hero + product shot, how it works, starters, features,
    pages). Engineering stats moved out of the hero.
38. **Self-review fixes (2026-11-19):**
    - Theme-linked values show as readable chips ("↳ Radius md") instead of raw `var(--n-…)` text,
      and the token picker lists friendly names.
    - Simple mode always starts on the whole component; the part you clicked is suggested with a
      dashed pill.
    - Essentials use plain labels ("Border colour", "Corner radius").
    - Device switching stays available below 1180 px as a compact select.
    - Fixed the canvas frame shrinking in Desktop/Tablet/Compare.
    - Fixed the interface-size setting being lost on load.
39. **No "page loads twice" flash.** Pages briefly showed fully drawn and then animated in again.
    There were two causes:
    - The page-transition fade ran on first load, because React runs mount effects twice in
      development.
    - Entrance targets were visible until the motion runtime started after hydration.

    The fixes:
    - The page transition now runs only when the path actually changes, and in a layout effect
      (before paint).
    - The boot script sets `html[data-n-pre]`. The compiler emits a rule that keeps entrance
      targets at opacity 0 while it is set.
    - The runtime holds each target in its start pose with a WAAPI fill. This adds no DOM
      attributes, so hydration is safe. The hold is released when the entrance plays.
    - Nodes added by client navigation are scanned synchronously in the MutationObserver
      callback, before paint.
    - Safety timeout of 2.5 s; reduced motion skips the hold.
    - `scripts/flash-check.mjs` samples heading opacity on every frame to catch regressions.
40. **Late runtime ⇒ reveal once, never re-animate.**
    - If the page's JavaScript is slow (a dev server compiling), the boot script's hold expires
      after 1.2 s and reveals content with a 0.5 s CSS fade.
    - When the motion runtime then starts, it treats elements already on screen as entered.
      Before this, it hid them again ("gray page") and re-ran their entrances.
    - `SLOW=3500 node scripts/flash-check.mjs` reproduces this case.
41. **The product is consistency for AI-built apps; the export that matters is the Agent Kit.**
    - Tokens alone do not stop agents drifting. Skills alone only load when their description
      matches, get forgotten on long tasks, and agents approve their own work.
    - So the kit layers: rules written in the Studio (Guide) → the real components in the project →
      an always-loaded block in AGENTS.md/CLAUDE.md pointing at a generated SKILL.md →
      enforcement (`check.mjs` static, `audit.mjs` rendered + screenshots) → a review log the agent
      appends to, imported back into the Studio.
    - Rule packs are distilled from the luma-taste skill's owner reviews, minus Luma-specific
      identity. Three packs (use the system, consistency, proof) are always on.
42. **The kit ships the real components, not a description of them.** Component sources are
    copied with two import rewrites (`@/engine/react` → `../react`, `next/link` → `../link`); the
    motion runtime gets a static manifest through a small `apply` shim. Verified by installing the kit
    into a fresh Next.js 16 app, building it, and passing check + audit.
43. **The catalogue teaches compositions.** A prop list let an agent put text straight into `<Card>`
    and use a split Hero without media. The catalogue now lists companion parts (CardHeader…) and
    verified recipes; Hero defaults to `centered` when no media is given.
44. **The system must pass its own audit.** The kit audit found the default dark accent at 4.1:1
    against white labels and 11px labels in 14 recipes. Dark accent is now `oklch(0.57 0.2 264)`
    (4.6:1), brand presets pick label colour and lightness by measured contrast (`fitFill`), and
    the labels use `{text.xs}` (12px).
45. **Page changes never show an empty frame.** Filmed with a CDP screencast
    (`scripts/film-nav.mjs`): the page effect took the whole page, header included, to opacity 0.
    Page effects now stay at or above 85% opacity and move only `<main>`; sections keep their own
    entrances, so a page is revealed once. The Studio canvas navigates inside its iframe (a
    `navigate` message handled by the preview router) instead of reloading it.
46. **Components are a first-class view, beside pages.** Card view and canvas view are preview
    routes rendered inside the Studio canvas, so selection, live edits and outlines work there
    unchanged. A Pages | Components switch stays in the top bar at every width and remembers the
    last place in each view; opening a component focuses the Edit panel on it. Samples come from the
    Atlas; stages measure each sample and scale it only as far as needed (tall ones fit by width).
47. **Three kinds of motion, one panel.** Entrance, open & close, interactive and loops each have a
    tab in the Studio's Motion panel and a live page on the canvas (`/preview/motion-studio/<tab>`;
    `/preview/motion` is the older Motion Lab). Every control writes ordinary rules and tokens, so
    exports and the Agent Kit carry it without extra plumbing.
48. **Entrance sequence is a share of the duration.** `enterLead` (0–150 %) says when the next item
    starts relative to the previous one (0 = together, 33 = overlap, 100 = one after another), from the
    entrance-motion skill's "next starts at a third". `enterCap` bounds the total, `enterGroup` lets a
    whole section share one sequence. Fixed-ms stagger stays for systems that use it.
49. **Open and close are their own property group (`presence`).** One pair of keyframes driven by
    variables; closing replays the opening backwards (or fade/shrink/sink) `closeSpeed`× faster
    (default 1.6). A `[data-state="closed"]` rule swaps the animation name so Radix waits for it.
    Our portal wrapper (which carries `data-n`) is force-mounted and Overlay/Content opt back into
    their own presence; the menu animation moved onto Radix Content. Radix Select has no exit phase,
    so select lists animate on open only. Dialogs use one open animation at every width, because a
    breakpoint-scoped recipe value would outrank a user's edit on desktop.
50. **Loops are components with a contract** (`engine/components/loops.ts`): `data-n-loop` root (the
    runtime pauses it off screen), `loopAnim()` for cascade-driven length/speed/direction/pause,
    keyframes on the component def, seamless by construction (two copies, -50 %, padding not gap) and
    verified by comparing frames at the wrap. A master `motion.loop-speed` token scales all loops.
    Sixteen were built in parallel by four agents, each owning three files.
51. **One theme for the Studio and the page.** The light/dark toggle drives the Studio chrome and the
    canvas together and is remembered. Native `<option>`s get explicit themed colours, because the OS
    draws the list and otherwise showed light text on a white list.
52. **Marquee period is measured, not halved.** `scrollWidth / 2` ignored the gap after the last
    item, so each lap jumped by half a gap. The period is now where the second copy starts, and the
    marquee adds copies when the region is wider than two.
53. **The Studio is a workspace of libraries.** `/studio` lists every library on disk (grid or list,
    sorted by last edited, last opened or name, with search, rename, duplicate, download, delete and
    import), like Figma's file browser. The editor moved to `/studio/<id>`. The old single
    localStorage draft is migrated into a library on disk on first visit.
54. **New libraries start at about 20 %, not 0 %.** `/studio/new` is a five-step setup (name and purpose,
    look, colour, type and shape, depth and motion) over the starters and theme-model choices, with a
    live preview. Every step has a sensible default, so *Skip the rest* is always safe. The purpose
    picks the first preview page and seeds the guide.
55. **Figma-style editor: navigator left, properties right.** We read the request "the side menu
    belongs on the right" as Figma's layout: the panel you edit with (Style, Edit, Motion, Guide)
    is on the right, and the place you navigate (Pages, Components, Motion) is on the left, like
    Figma's layers. The icon rail is gone. Versions, history, export, view and motion-preview options
    moved into one main menu and dialogs, so the top bar holds only name, save state, device,
    undo/redo, compare, theme, open and Export.
56. **Our own menus everywhere.** Every native `<select>` became `Pick` (Radix DropdownMenu with a
    radio group, same `value`/`onChange`/`<option>` API), and context menus use `Menu`. They follow the
    Studio theme in light and dark; native lists are drawn by the OS and did not.
57. **Autosave without clutter.** Edits are written to `system.json` 700 ms after they stop, with no
    version snapshot. Versions are made on purpose (Ctrl S, with an optional note). If the disk is
    unreachable the draft is kept in localStorage and the badge says *Offline*; a newer draft wins on
    the next open.
58. **Restyle keeps identity.** Applying a starter inside a library swaps tokens, rules and components
    but keeps the library's name, id and guide, and records `basedOn`. Ctrl Z undoes it.
59. **Online build on Cloudflare Workers, not Pages.** Pages' Next.js adapter (next-on-pages) is
    deprecated and doesn't support Next 16; Cloudflare's supported path is OpenNext on Workers.
    Libraries are stored in D1 there (strongly consistent, unlike KV, so autosave-then-reload is safe);
    `lib/storage.ts` picks D1 when the `DB` binding exists and the disk otherwise. The Agent Kit's
    source files are bundled into a static asset at build time, because a Worker has no project folder.
    The Cloudflare build uses webpack: Turbopack couldn't resolve its Google Fonts loader on the laptop.

60. **The landing performs the product.** The hero is one product screen built from real Normy
    components that re-skins itself through every starter look (a soft wipe, 4.2 s each, hover pauses,
    a chip pins one, "Use on this site" applies it). Looks are scoped by setting each starter's
    compiled tokens on `.lp-look[data-look]` (built on the server in `components/site/looks.ts`), so
    only tokens change inside the stage; component rules stay the page's. The rest of the page is
    styled only with `--n-*` tokens, so "Try it here" re-skins the landing too. Sections follow the
    owner's design guide: one idea, one use and one motion each (entrance, interaction, loop).
61. **Resets stay at zero specificity.** `button { font: inherit }` outranked the engine's `:where()`
    size rules, so every `<button>` Normy Button ignored its size's font size while link buttons kept
    it. The reset in `app/globals.css` and in the kit's `base.css` is now `:where(button, …)`.
62. **Presets come from the design skills, and stay plain systems.** Each design-direction skill
    (made by the design-system-extractor from a real site) is converted into an ordinary Normy
    system in `engine/systems/presets/`: tokens, dark, rules, and a guide with the skill's do/don't
    rules. No preset ships its own component code, so every preset stays editable in the Studio and
    exports to the Agent Kit like any library. Signature pieces of a sample site are reached with
    rules scoped by `nid` (instance) or by custom variants the preset registers; under another style
    they fall back to the plain component. Fidelity is checked by screenshotting the skill's own
    template next to the Normy page with the preset (`screenshots/presets/<id>/ref-*` vs `normy-*`).
    Names are our own ("Bazaar", "Harvest"…); setup says "In the spirit of <site>" as a credit.
63. **Setup asks for the kind of website first.** Categories (`engine/systems/categories.ts`) carry
    sample pages and recommended styles. Step 2 lists the recommended styles first and every other
    style after them, all previewed live on that category's sample site, with page tabs, a preview-
    only light/dark switch (dark-first styles open in dark) and "open full page". "Use <style>"
    creates the library at once; "Fine-tune first" goes on to colour, type and motion.
64. **Persian is a language of the same system, not another system.** Sample sites read `?lang=fa`
    and switch to Persian and right-to-left (`components/preview/site-lang.tsx`). Preset font stacks
    fall back to Vazirmatn for Persian glyphs, and a system can carry `fa` token overrides (emitted
    as `:root:lang(fa)`) for the Persian type scale, leading and tracking. Unfinished presets
    describe themselves as "Placeholder…" and are hidden by `READY_STYLES`.
65. **`?style=<id>&mode=dark` on any page** applies a style without saving it, for setup's "open full
    page", for checks and for screenshots.

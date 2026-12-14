# Normy — design it once, every agent builds it your way

AI coding agents (Claude Code, Codex, Cursor…) build UI that looks fine page by page but drifts:
different buttons, spacing and colours on every page, and rules you have to explain again each time.
Normy fixes that in two halves:

1. **A studio for the look.** Pick a style, click anything on a real page to refine it, and every page
   updates live.
2. **An Agent Kit for your agents.** One folder for your project: the real components and CSS, a design
   skill written from your system and your rules, and checks the agent must pass before it may call a
   page done. When you correct the agent, it records the lesson in the kit's review log; import that
   log back into the Studio and every future project inherits it.

![The Normy Studio](public/studio-hero.png)

## Start

```bash
pnpm install
pnpm dev            # http://localhost:3000  (use --port 3001 if 3000 is taken)
```

Open **`/studio`**: your **libraries** (like Figma's file browser). **New library** walks you through
a five-step setup (name and purpose, look, colour, type and shape, depth and motion) with a live
preview, so every library starts already looking finished. Each library opens in the editor at
`/studio/<id>`.
Step-by-step setup, production build, tests and troubleshooting: [RUNNING.md](RUNNING.md).
Online test build: https://normy.mathofdynamic2.workers.dev (see RUNNING.md → Online version).

## How you work in the Studio

The editor has three areas: the **navigator** on the left (Pages, Components, Motion), the canvas in
the middle, and **properties** on the right (Style, Edit, Motion, Guide). Everything else lives in the
main menu (the Normy logo, top left): versions, history, export, view options, commands.

| Step | Where | What you do |
|---|---|---|
| 1. Style | **Style** tab | Big choices, one click each: brand colour (or any colour), neutrals, corners, spacing, fonts, depth, motion. *Restyle from a starter* swaps the whole look but keeps your name and guide. *Fine-tune* opens the exact tokens. |
| 2. Edit | **Edit** tab, or **Select** in the canvas dock (shortcut **I**) | Click an element. Choose *Every button / Only one style / Just this one*, pick a state tab (Hover, Pressed…), and change its essentials. *Show all properties* has everything else. |
| 3. Components | Navigator → **Components** | Every component as a card; open one for its canvas view (variants, sizes, frozen states, motion, parts). The Edit tab follows the open component. |
| 4. Motion | Navigator → **Motion** | Entrance, Open & close, Interactive and Loops, each with a live page. |
| 5. Check | Top bar | Device (Phone/Tablet/Desktop/Fit), light/dark (the Studio and the page switch together), Compare for before/after. |
| 6. Guide | **Guide** tab | What the product is and how it should feel, rule packs, your own do/never rules, lessons. |
| 7. Save & export | Automatic, **Ctrl S**, **Export** | Every change autosaves to `design-systems/<id>/system.json`. **Ctrl S** (or *Save version*) adds a named version you can restore or compare. **Export** gives the Agent Kit (recommended) or CSS, Tailwind v4, TypeScript, W3C tokens, JSON. |

For experts, **Edit → Advanced** is the full cascade inspector: every scope (component, variant,
size, part, instance, state, breakpoint, mode), all 279 properties and where each value comes from.

**Comfort.** Drag the properties edge to resize it (double-click resets). **Main menu → View** sets the
interface size and shows or hides either side; **Ctrl \\** hides both to give the canvas the whole width.

**Keyboard.** **Ctrl/⌘ K** commands · **Ctrl \\** hide panels · **I** select mode · **Esc** interact · **Ctrl Z / Ctrl ⇧ Z**
undo/redo · **Ctrl S** save a version. On preview pages, **Ctrl J** switches page and system.

## The Agent Kit

Download it from **Export**, or install it straight into a project from this repo:

```bash
pnpm kit <saved-system-id | starter-id | system.json> <path/to/project>
```

That writes `<project>/normy/` (keeping an existing `review-log.md`), adds an instruction block to
`AGENTS.md` and `CLAUDE.md`, and installs the skill into `.claude/skills/` and `.agents/skills/`.

| In the kit | What it does |
|---|---|
| `SKILL.md` | The contract, workflow, identity, rules, lessons. Generated from the system + Guide |
| `references/` | Component catalogue with props and verified recipes, every token, setup, motion |
| `components/`, `styles/`, `fonts.ts`, `provider.tsx` | The real React components, the compiled system CSS, fonts, motion runtime |
| `scripts/check.mjs` | Static check, no dependencies: raw colours, Tailwind palette classes, foreign fonts, `transition: all`, truncated text, hand-rolled controls… |
| `scripts/audit.mjs` | Rendered check (Playwright) at 375/1440 × light/dark: off-system colours, contrast, clipped text, overflow, layout shift; writes screenshots to look at |
| `review-log.md` | Where agents record your corrections; import it back in **Guide → Lessons** |

## Other pages

| URL | What |
|---|---|
| `/` | Product home: starter looks you can try in place |
| `/preview/saas` … | 19 real product pages (11 marketing, 8 app screens) |
| `/preview/components` | Components: card view; `/preview/components/<name>` is one component in full |
| `/preview/atlas` | Every component × variant × size × state on one long page |
| `/preview/motion` | Motion Lab |
| `/preview/analyzer` | Contrast, coverage, token usage, rule hygiene |

## Scripts

```bash
pnpm check          # typecheck + lint
pnpm e2e            # Studio end-to-end (own dev server on :3100)
URL=http://localhost:3001 node scripts/motion-check.mjs   # Motion section, overlays, loops, theme
pnpm kit <system> <project>   # install / update an Agent Kit in a project
pnpm screenshots    # all pages × 390/768/1440 × light/dark → screenshots/final
pnpm build          # production build
```

## Under the hood

Every visual and motion decision is data: a registry of 428 properties (149 tokens + 279 component
properties), resolved through an 8-level cascade into one stylesheet. See `docs/ARCHITECTURE.md`,
`docs/PROPERTY-SPACE.md` and `docs/DECISIONS.md`; progress is in `PROGRESS.md`.

- `engine/`: registry, cascade, compiler, exports, diff, contrast, runtime
- `components/normy/`: the library (81 components, 16 of them loops)
- `components/studio/`: the Studio
- `design-systems/`: your saved systems (git-ignored)

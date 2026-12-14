# Running Normy yourself

Everything below runs from the `normy-ui` folder:

```bash
cd D:\Python_Projects\Normy\normy-ui
```

## 1. What you need (one time)

| Tool | Version | Check with |
|---|---|---|
| Node.js | 20 or newer (22 works) | `node -v` |
| pnpm | 11 (the project pins `pnpm@11.18.0`) | `pnpm -v` |

If `pnpm` is missing or broken, turn it on through Node's corepack:

```bash
corepack enable
corepack prepare pnpm@11.18.0 --activate
```

If corepack itself fails, use `npx pnpm@11.18.0` wherever this guide says `pnpm`.
Avoid `npm install`: it ignores `pnpm-lock.yaml` and can install different versions.

## 2. Install the packages

Run this the first time, and again whenever `package.json` changes (for example after a `git pull`):

```bash
pnpm install
```

## 3. Start it

Port 3000 is used by your other project (Luma), so run Normy on **3001**:

```bash
pnpm dev --port 3001
```

Wait until it prints `Ready`, then open:

- **http://localhost:3001/studio**: your libraries. **New library** starts the setup; click a library to edit it
- http://localhost:3001: the home page

The first page takes a few seconds to compile. After that, changes are instant.
Press **Ctrl + C** in that terminal to stop the server.

### Places worth knowing in the Studio

| Where | How to get there |
|---|---|
| All libraries | **/studio**, or **Main menu → Back to libraries** |
| Pages, Components, Motion | The navigator on the left |
| Style, Edit, Motion, Guide | The properties panel on the right |
| Versions, History, Export, View options | The main menu (Normy logo, top left) |
| Motion tabs (Entrance, Open & close, Interactive, Loops) | Navigator → Motion |
| Light / dark | The sun/moon button in the top bar (it switches the Studio and the page together) |
| Commands | **Ctrl + K** |

### On Linux with the project on an NTFS drive

Two workarounds were needed on the laptop (`/mnt/drive/...`, an `ntfs3` mount):

```bash
npx pnpm@11.18.0 install --config.node-linker=hoisted   # Turbopack can't follow pnpm's symlinks on NTFS
npx next dev --webpack --port 3001                      # Turbopack is flaky on the slow disk
```

The first page compiles slowly there (one to two minutes); after that it is quick.

## 4. Production build (optional)

This is faster, and it's what you would deploy. **Stop the dev server first**, because both use the `.next` folder.

```bash
pnpm build
pnpm start --port 3001
```

## 5. Checks (optional)

Type and lint check (no server needed):

```bash
pnpm check
```

Browser tests drive a real Chromium. The first time, install it:

```bash
npx playwright install chromium
```

Then, **with the dev server running on 3001**, run these in a second terminal (Git Bash):

```bash
URL=http://localhost:3001 node scripts/motion-check.mjs       # Motion section
URL=http://localhost:3001 node scripts/components-check.mjs   # Components view
URL=http://localhost:3001 node scripts/kit-ui-check.mjs       # Agent Kit export
URL=http://localhost:3001 node scripts/flash-check.mjs        # no flash on page change
```

This one starts and stops its own temporary server on port 3100, so it doesn't need yours:

```bash
pnpm e2e
```

## 6. Online version (Cloudflare)

Live test build: **https://normy.mathofdynamic2.workers.dev** (a Cloudflare Worker, built with OpenNext).
Online, libraries are saved in the Cloudflare D1 database `normy` instead of `design-systems/`.
Anyone with the link can create and delete libraries there, so treat it as a shared test space.

To publish a new version, make an API token (Cloudflare → My Profile → API Tokens → "Edit Cloudflare
Workers" template, plus Account → D1 → Edit), then:

```bash
export CLOUDFLARE_API_TOKEN=<token>  CLOUDFLARE_ACCOUNT_ID=<account id>
pnpm cf:deploy         # bundles the kit sources, builds with OpenNext, uploads
pnpm cf:preview        # or: run the built worker locally in Cloudflare's runtime first
```

From some networks `*.workers.dev` is throttled or blocked (from the laptop it downloaded at a few
hundred bytes per second while other Cloudflare sites were fast). A custom domain on Cloudflare avoids that.

## 7. Agent Kit into another project

```bash
pnpm kit <saved-system-id | starter-id | system.json> <path/to/project>
```

See the README for what the kit contains.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Port 3001 is in use` | Another Normy server is still running. Close its terminal, or find and stop it: `netstat -ano \| findstr :3001`, then `taskkill /PID <pid> /F`. Never stop whatever is on port 3000 (that's Luma). |
| Page looks old or half-styled after an update | Hard refresh with **Ctrl + Shift + R**. |
| Strange build errors after switching branches or pulling | Stop the server, delete the `.next` folder, then start again. |
| `pnpm` errors mentioning corepack or signatures | Use `npx pnpm@11.18.0 install` and `npx pnpm@11.18.0 dev --port 3001`. |
| Browser tests can't find a browser | Run `npx playwright install chromium`. Installed Google Chrome also works as a fallback. |
| In PowerShell, `URL=... node ...` doesn't work | Use `$env:URL="http://localhost:3001"; node scripts/motion-check.mjs`, or run it in Git Bash. |

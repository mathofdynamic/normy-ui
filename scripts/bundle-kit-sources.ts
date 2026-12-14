/* Bundles the files the Agent Kit copies (component sources, motion runtime, kit template) into
 * public/_normy/kit-sources.json. The Cloudflare build has no project folder to read them from,
 * so lib/kit.ts loads this static asset there instead. Run by `pnpm cf:build`. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { KIT_SOURCES_ASSET, kitSourceFiles } from "../lib/kit";

async function main() {
  const files = await kitSourceFiles(process.cwd());
  const out = path.join(process.cwd(), "public", KIT_SOURCES_ASSET);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(files));
  console.log(`kit sources: ${Object.keys(files).length} files → ${path.relative(process.cwd(), out)}`);
}

void main();

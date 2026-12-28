import { compile } from "@/engine/compile";
import { COMPONENTS } from "@/engine/components";
import { STARTERS } from "@/engine/systems";

/** Pull the declarations out of the first `<selector>{…}` block. */
function block(css: string, selector: string): string {
  const at = css.indexOf(`${selector}{`);
  if (at < 0) return "";
  const start = at + selector.length + 1;
  return css.slice(start, css.indexOf("}", start));
}

/**
 * Every starter's tokens, scoped to `.lp-look[data-look="<id>"]`, so a part of the
 * landing can wear a different look than the rest of the page. Built on the server.
 */
export function lookCss(): string {
  return STARTERS.map((s) => {
    const css = compile(s, COMPONENTS).css;
    const light = block(css, ":root");
    const dark = block(css, ":root.dark");
    const sel = `.lp-look[data-look="${s.meta.id}"]`;
    return `${sel}{${light}}\n:root.dark ${sel}{${dark}}`;
  }).join("\n");
}

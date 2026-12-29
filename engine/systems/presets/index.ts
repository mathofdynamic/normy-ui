import type { DesignSystem } from "../../types";
import { bazaar } from "./bazaar";
import { harvest } from "./harvest";
import { wander } from "./wander";
import { care } from "./care";
import { ledger } from "./ledger";
import { blueprint } from "./blueprint";
import { bevel } from "./bevel";
import { noir } from "./noir";
import { nightglass } from "./nightglass";
import { showroom } from "./showroom";
import { paper } from "./paper";
import { figure } from "./figure";
import { kinetic } from "./kinetic";

/** Presets converted from the design-direction skills. Each is only tokens + rules, like the starters. */
export const PRESETS: DesignSystem[] = [bazaar, harvest, wander, care, ledger, blueprint, bevel, noir, nightglass, showroom, paper, figure, kinetic];

/** Where each preset came from (shown as "Style reference" in setup). */
export const PRESET_SOURCES: Array<{ id: string; skill: string; reference: string }> = [
  { id: "bazaar", skill: "shop-design", reference: "Digikala" },
  { id: "harvest", skill: "restaurant-design", reference: "Sweetgreen" },
  { id: "wander", skill: "travel-design", reference: "Hipcamp" },
  { id: "care", skill: "clinic-design", reference: "Headspace" },
  { id: "ledger", skill: "fintech-design", reference: "Wise" },
  { id: "blueprint", skill: "cloudflare-design-landing", reference: "Cloudflare" },
  { id: "bevel", skill: "clerk-design", reference: "Clerk" },
  { id: "noir", skill: "resend-design", reference: "Resend" },
  { id: "nightglass", skill: "raycast-design", reference: "Raycast" },
  { id: "showroom", skill: "apple-design", reference: "Apple" },
  { id: "paper", skill: "ramp-design", reference: "Ramp" },
  { id: "figure", skill: "warp-design", reference: "Warp" },
  { id: "kinetic", skill: "lusion-design", reference: "Lusion" },
];

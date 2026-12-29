import type { DesignSystem } from "../types";
import { normy } from "./normy";
import { PRESETS } from "./presets";
import { brutalist, editorial, glassSystem, luxury, material, neumorphic, playful, terminal } from "./starters";

export const STARTERS: DesignSystem[] = [normy, brutalist, glassSystem, editorial, neumorphic, material, terminal, playful, luxury];
export { PRESETS, PRESET_SOURCES } from "./presets";
/** Every ready-made style: the presets made from the design skills, then the classic starters. */
export const ALL_STYLES: DesignSystem[] = [...PRESETS, ...STARTERS];
/** Styles ready to offer: presets still being converted describe themselves as a placeholder. */
export const READY_STYLES: DesignSystem[] = ALL_STYLES.filter((s) => !s.meta.description?.startsWith("Placeholder"));
export const DEFAULT_SYSTEM = normy;
export const getStarter = (id: string) => ALL_STYLES.find((s) => s.meta.id === id);

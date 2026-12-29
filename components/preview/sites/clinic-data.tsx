import { faDigits } from "@/components/preview/site-lang";
import type { SiteLang } from "@/engine/systems/categories";

/* ------------------------------------------------------------------ *
 * Sample clinic for the "care" style: Fernhill Family Clinic (English) /
 * درمانگاه خانوادهٔ آویشن (Persian). Original names; doctors are
 * invented stand-ins drawn without faces. Times are generated from a
 * fixed "today" so server and client render the same.
 * ------------------------------------------------------------------ */

export const ART = (name: string) => `/sites/clinic/${name}.svg`;

/** The sample's "today": Tuesday 29 December 2026 = سه‌شنبه ۸ دی ۱۴۰۵. */
const TODAY = Date.UTC(2026, 11, 29, 12);
const DAY = 86400000;

export interface OpenDay {
  key: string;
  label: string;
  short: string;
  offset: number;
}

/** The next six open days. Persian: Saturday-first week, Friday closed. English: Sunday closed. */
export function openDays(lang: SiteLang, count = 6): OpenDay[] {
  const closed = lang === "fa" ? 5 : 0; // getUTCDay: 5 = Friday, 0 = Sunday
  const long = new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const short = new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const dm = new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { day: "numeric", month: lang === "fa" ? "long" : "short", timeZone: "UTC" });
  const out: OpenDay[] = [];
  for (let i = 0; out.length < count; i++) {
    const d = new Date(TODAY + i * DAY);
    if (d.getUTCDay() === closed) continue;
    const name = i === 0 ? (lang === "fa" ? "امروز" : "Today") : i === 1 ? (lang === "fa" ? "فردا" : "Tomorrow") : null;
    out.push({ key: d.toISOString().slice(0, 10), offset: i, label: long.format(d), short: name ? `${name} ${dm.format(d)}` : short.format(d) });
  }
  return out;
}

/** "8:30 am" or «۸:۳۰» (Persian: 24-hour clock, no leading zero). */
export function clock(min: number, lang: SiteLang) {
  const h = Math.floor(min / 60);
  const m = String(min % 60).padStart(2, "0");
  if (lang === "fa") return faDigits(`${h}:${m}`);
  return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? "am" : "pm"}`;
}

/** Toman with Persian digits and the Persian thousands separator. */
export function toman(n: number) {
  return `${faDigits(n.toLocaleString("en-US")).replace(/,/g, "٬")} تومان`;
}

export interface Doctor {
  id: string;
  img: string;
  name: { en: string; fa: string };
  role: { en: string; fa: string };
  place: { en: string; fa: string };
  fee: { en: string; fa: string };
  /** Working window in minutes from midnight, and the step between visits. */
  from: number;
  to: number;
  step: number;
  seed: number;
}

export const DOCTORS: Doctor[] = [
  { id: "feld", img: "p-3", name: { en: "Dr Nora Feld", fa: "دکتر مریم صدری" }, role: { en: "Family doctor", fa: "پزشک خانواده" }, place: { en: "Fernhill Road", fa: "شعبهٔ ولیعصر" }, fee: { en: "$60", fa: toman(450000) }, from: 8 * 60 + 30, to: 13 * 60, step: 30, seed: 3 },
  { id: "achebe", img: "p-13", name: { en: "Dr Samuel Achebe", fa: "دکتر کاوه نیک‌نام" }, role: { en: "Children’s doctor", fa: "متخصص کودکان" }, place: { en: "Fernhill Road", fa: "شعبهٔ ولیعصر" }, fee: { en: "$65", fa: toman(520000) }, from: 9 * 60, to: 14 * 60, step: 20, seed: 7 },
  { id: "tan", img: "p-1", name: { en: "Dr Leyla Tan", fa: "دکتر نسرین فرهادی" }, role: { en: "Dentist", fa: "دندان‌پزشک" }, place: { en: "Quay Street", fa: "شعبهٔ پونک" }, fee: { en: "$85", fa: toman(600000) }, from: 15 * 60, to: 19 * 60, step: 30, seed: 11 },
  { id: "mehta", img: "p-8", name: { en: "Ravi Mehta", fa: "امید رستمی" }, role: { en: "Physiotherapist", fa: "کارشناس فیزیوتراپی" }, place: { en: "Quay Street", fa: "شعبهٔ پونک" }, fee: { en: "$70", fa: toman(380000) }, from: 10 * 60, to: 17 * 60, step: 45, seed: 5 },
];

/** Persian stand-ins: women in light / dark headscarves, as references/persian.md asks. */
export const FA_IMG: Record<string, string> = { feld: "p-9", achebe: "p-13", tan: "p-5", mehta: "p-8" };

/** Free times of a doctor on a day (sample: a stable share of times is taken). */
export function freeTimes(d: Doctor, offset: number): number[] {
  const out: number[] = [];
  let k = 0;
  // Today only the afternoon of the window is left.
  const start = offset === 0 ? d.from + Math.round((d.to - d.from) / 2 / d.step) * d.step : d.from;
  for (let t = start; t + d.step <= d.to; t += d.step, k++) {
    if ((d.seed * 7 + k * 5 + offset * 3) % 4 !== 0) out.push(t);
  }
  return out;
}

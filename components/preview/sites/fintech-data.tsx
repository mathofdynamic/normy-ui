import type { SiteLang } from "@/engine/systems/categories";

/* ------------------------------------------------------------------ *
 * Sample data for the fintech home ("Ledger" style). Every rate, fee,
 * provider and review here is a sample and is labelled as one on the page.
 * Unit = price of 1 in toman.
 * ------------------------------------------------------------------ */

export type Code = "IRT" | "USD" | "EUR" | "GBP" | "AED" | "TRY" | "CAD";
export interface Currency {
  code: Code;
  unit: number;
  d: number;
  en: string;
  fa: string;
  short: { en: string; fa: string };
}

export const CUR: Record<Code, Currency> = {
  IRT: { code: "IRT", unit: 1, d: 0, en: "Iranian toman", fa: "تومان", short: { en: "Toman", fa: "تومان" } },
  USD: { code: "USD", unit: 100000, d: 2, en: "US dollar", fa: "دلار آمریکا", short: { en: "USD", fa: "دلار" } },
  EUR: { code: "EUR", unit: 116000, d: 2, en: "Euro", fa: "یورو", short: { en: "EUR", fa: "یورو" } },
  GBP: { code: "GBP", unit: 134000, d: 2, en: "British pound", fa: "پوند انگلیس", short: { en: "GBP", fa: "پوند" } },
  AED: { code: "AED", unit: 27230, d: 2, en: "UAE dirham", fa: "درهم امارات", short: { en: "AED", fa: "درهم" } },
  TRY: { code: "TRY", unit: 2400, d: 2, en: "Turkish lira", fa: "لیر ترکیه", short: { en: "TRY", fa: "لیر" } },
  CAD: { code: "CAD", unit: 72500, d: 2, en: "Canadian dollar", fa: "دلار کانادا", short: { en: "CAD", fa: "دلار کانادا" } },
};
export const CODES = Object.keys(CUR) as Code[];

/** Our fee: 0.4% plus a fixed 60,000 toman (sample). */
export const FEE = { pct: 0.4, fixedBase: 60000 };
export const LIMIT_TOMAN = 5_000_000_000;

export interface Provider {
  us?: boolean;
  mark: string;
  en: string;
  fa: string;
  pct: number;
  fixedBase: number;
  /** Hidden margin in the exchange rate, percent. */
  margin?: number;
}
export const PROVIDERS: Provider[] = [
  { us: true, mark: "K", en: "Kavan", fa: "کاوان", pct: 0.4, fixedBase: 60000 },
  { mark: "A", en: "Bank A (sample)", fa: "بانک الف (نمونه)", pct: 0.5, fixedBase: 900000, margin: 1.9 },
  { mark: "B", en: "Bank B (sample)", fa: "بانک ب (نمونه)", pct: 0.3, fixedBase: 1500000, margin: 2.6 },
  { mark: "E", en: "Exchange office (sample)", fa: "صرافی (نمونه)", pct: 0, fixedBase: 400000, margin: 3.8 },
];

/** Fee in the send currency, and what arrives, for one provider. */
export function quote(amount: number, from: Code, to: Code, p: Provider = PROVIDERS[0]) {
  const f = CUR[from];
  const t = CUR[to];
  const fee = (amount * p.pct) / 100 + p.fixedBase / f.unit;
  const mid = f.unit / t.unit;
  const rate = mid * (1 - (p.margin ?? 0) / 100);
  const get = Math.max(0, (amount - fee) * rate);
  const cost = amount - get / mid; // fee + the hidden part, in the send currency
  return { fee, rate, mid, get, cost };
}

/* ---------------- formatting ---------------- */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
/** 1,234.50 in English; ۱٬۲۳۴٫۵۰ in Persian. */
export function fmt(n: number, d: number, lang: SiteLang) {
  const s = n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  if (lang !== "fa") return s;
  return s.replace(/\d/g, (x) => FA_DIGITS[Number(x)]).replace(/,/g, "٬").replace(/\./g, "٫");
}
/** Reads typed or pasted Persian, Arabic or Latin digits, separators and the word toman. */
export function parseAmount(text: string): number | null {
  const t = text
    .replace(/[۰-۹]/g, (x) => String(x.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 0x0660))
    .replace(/تومان|toman/gi, "")
    .replace(/[٬,\s]/g, "")
    .replace(/[٫/]/g, ".");
  if (!t) return null;
  if (!/^\d*\.?\d*$/.test(t)) return NaN;
  const v = Number(t);
  return Number.isFinite(v) ? v : NaN;
}
export const pct = (n: number, lang: SiteLang) => {
  const s = `${fmt(Math.abs(n), 2, lang)}${lang === "fa" ? "٪" : "%"}`;
  return n >= 0 ? `+${s}` : `−${s}`;
};

/* ---------------- rates board ---------------- */

export type Kind = "cur" | "gold" | "coin";
export interface RateRow {
  c: string;
  en: string;
  fa: string;
  price: number;
  ch: number;
  k: Kind;
  flag: string;
}
export const RATES: RateRow[] = [
  { c: "USD", en: "US dollar", fa: "دلار آمریکا", price: 100000, ch: 0.62, k: "cur", flag: "USD" },
  { c: "EUR", en: "Euro", fa: "یورو", price: 116000, ch: -0.34, k: "cur", flag: "EUR" },
  { c: "GBP", en: "British pound", fa: "پوند انگلیس", price: 134000, ch: 0.18, k: "cur", flag: "GBP" },
  { c: "AED", en: "UAE dirham", fa: "درهم امارات", price: 27230, ch: 0.58, k: "cur", flag: "AED" },
  { c: "TRY", en: "Turkish lira", fa: "لیر ترکیه", price: 2400, ch: -1.12, k: "cur", flag: "TRY" },
  { c: "CAD", en: "Canadian dollar", fa: "دلار کانادا", price: 72500, ch: 0.27, k: "cur", flag: "CAD" },
  { c: "XAU", en: "Gold, 1 g 18k", fa: "طلای ۱۸ عیار، یک گرم", price: 10400000, ch: 1.46, k: "gold", flag: "XAU" },
  { c: "BTC", en: "Bitcoin", fa: "بیت‌کوین", price: 9500000000, ch: 2.81, k: "coin", flag: "BTC" },
  { c: "ETH", en: "Ethereum", fa: "اتریوم", price: 310000000, ch: -1.94, k: "coin", flag: "ETH" },
  { c: "USDT", en: "Tether", fa: "تتر", price: 100200, ch: 0.05, k: "coin", flag: "USDT" },
];

/** Deterministic sample history: n daily prices ending at `end`. */
export function history(seed: string, end: number, n: number, vol = 0.006) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return h / 2 ** 32;
  };
  const out = [end];
  for (let i = 1; i < n; i++) out.unshift(out[0] * (1 + (rnd() - 0.5) * 2 * vol));
  return out.map((v) => Math.round(v));
}

/* ---------------- dates ---------------- */

const FA_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Gregorian → Jalali (the usual arithmetic algorithm). */
export function toJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

/** "29 Dec" or «۸ دی»; with year when asked. */
export function dayLabel(date: Date, lang: SiteLang, withYear = false) {
  if (lang === "fa") {
    const [y, m, d] = toJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return `${fmt(d, 0, "fa")} ${FA_MONTHS[m - 1]}${withYear ? ` ${String(y).replace(/\d/g, (x) => FA_DIGITS[Number(x)])}` : ""}`;
  }
  return `${date.getDate()} ${EN_MONTHS[date.getMonth()]}${withYear ? ` ${date.getFullYear()}` : ""}`;
}

/** The sample "now" of this page: 29 Dec 2026 (8 Dey 1405), 11:20. */
export const NOW = new Date(2026, 11, 29, 11, 20);
export const daysBack = (n: number) => Array.from({ length: n }, (_, i) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - (n - 1 - i)));

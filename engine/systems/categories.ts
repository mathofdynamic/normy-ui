/* ------------------------------------------------------------------ *
 * Kinds of website a library can be for. Setup asks for one first, then
 * shows every style on that category's sample site. `styles` lists the
 * recommended styles first; every other style is still offered after them.
 * ------------------------------------------------------------------ */

export type SiteLang = "en" | "fa";

export interface SiteCategory {
  id: string;
  label: string;
  labelFa: string;
  hint: string;
  icon: import("@/components/normy/icon").IconName;
  /** Sample site pages, first one is the home. Persian is the same path with ?lang=fa. */
  pages: Array<{ path: string; title: string }>;
  /** Persian pages exist for this category. */
  fa: boolean;
  /** Written into the library guide, so agents know what they are building. */
  product: string;
  /** Recommended styles, best match first. */
  styles: string[];
}

export const CATEGORIES: SiteCategory[] = [
  {
    id: "shop",
    label: "Online shop",
    labelFa: "فروشگاه اینترنتی",
    hint: "Stores and marketplaces",
    icon: "bag",
    pages: [{ path: "/preview/sites/shop", title: "Shop home" }, { path: "/preview/shop", title: "Listing" }, { path: "/preview/shop/product", title: "Product" }],
    fa: true,
    product: "An online shop or marketplace: home with deals and product rails, listings with filters, product pages, cart and checkout.",
    styles: ["bazaar", "showroom", "bevel", "normy"],
  },
  {
    id: "restaurant",
    label: "Restaurant or café",
    labelFa: "رستوران و کافه",
    hint: "Menus, ordering, bookings",
    icon: "utensils",
    pages: [{ path: "/preview/sites/restaurant", title: "Restaurant home" }],
    fa: true,
    product: "A restaurant or café website: menu, online ordering, branches and table booking.",
    styles: ["harvest", "editorial", "luxury", "playful"],
  },
  {
    id: "travel",
    label: "Travel and booking",
    labelFa: "سفر و رزرو",
    hint: "Hotels, tours, tickets",
    icon: "plane",
    pages: [{ path: "/preview/sites/travel", title: "Travel home" }],
    fa: true,
    product: "A travel website: search for stays, tours and tickets, results, detail pages and booking.",
    styles: ["wander", "showroom", "harvest", "normy"],
  },
  {
    id: "clinic",
    label: "Clinic or health",
    labelFa: "کلینیک و سلامت",
    hint: "Doctors, services, booking",
    icon: "stethoscope",
    pages: [{ path: "/preview/sites/clinic", title: "Clinic home" }],
    fa: true,
    product: "A clinic or health-service website: services, doctors, free appointment times and booking.",
    styles: ["care", "wander", "material", "normy"],
  },
  {
    id: "fintech",
    label: "Finance and payments",
    labelFa: "مالی و پرداخت",
    hint: "Banks, wallets, exchanges",
    icon: "wallet",
    pages: [{ path: "/preview/sites/fintech", title: "Finance home" }],
    fa: true,
    product: "A finance website: money transfer, payments or exchange, with calculators, rates and plans.",
    styles: ["ledger", "paper", "bevel", "nightglass"],
  },
  {
    id: "saas",
    label: "Product or SaaS site",
    labelFa: "سایت محصول نرم‌افزاری",
    hint: "Landing, pricing, sign-up",
    icon: "rocket",
    pages: [{ path: "/preview/saas", title: "Home" }, { path: "/preview/pricing", title: "Pricing" }, { path: "/preview/signup", title: "Sign up" }],
    fa: false,
    product: "A marketing website that explains the product and turns visitors into sign-ups.",
    styles: ["blueprint", "bevel", "noir", "nightglass", "showroom", "paper", "figure", "kinetic"],
  },
  {
    id: "app",
    label: "Web app or dashboard",
    labelFa: "داشبورد و پنل",
    hint: "Tables, charts, settings",
    icon: "layout",
    pages: [{ path: "/preview/app", title: "Analytics" }, { path: "/preview/app/table", title: "Table" }, { path: "/preview/app/settings", title: "Settings" }],
    fa: false,
    product: "A web app people use every day: dashboards, tables, settings and forms.",
    styles: ["blueprint", "bevel", "noir", "normy", "material"],
  },
  {
    id: "portfolio",
    label: "Portfolio or studio",
    labelFa: "نمونه‌کار",
    hint: "Work and case studies",
    icon: "image",
    pages: [{ path: "/preview/portfolio", title: "Portfolio" }],
    fa: false,
    product: "A portfolio that shows off work and case studies.",
    styles: ["kinetic", "figure", "editorial", "brutalist"],
  },
  {
    id: "content",
    label: "Blog or docs",
    labelFa: "وبلاگ و مستندات",
    hint: "Articles and reading",
    icon: "file",
    pages: [{ path: "/preview/blog", title: "Blog" }, { path: "/preview/blog/article", title: "Article" }, { path: "/preview/docs", title: "Docs" }],
    fa: false,
    product: "A content site: articles, documentation and long-form reading.",
    styles: ["editorial", "paper", "figure", "normy"],
  },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

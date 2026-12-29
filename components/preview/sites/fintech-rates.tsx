"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Badge, Box, Button, Card, CardBody, Chart, Chip, EmptyState, Heading, Input, Row, SegmentedControl, Select, Stack, Table, TBody, Td, Text, Th, THead, Tr } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { useSiteLang, useT } from "@/components/preview/site-lang";
import { Flag } from "./fintech-calc";
import { RATES, dayLabel, daysBack, fmt, history, pct, type Code, type Kind } from "./fintech-data";

/* ------------------------------------------------------------------ *
 * Rates board (search, filters, sort, watch list, empty state) and the
 * price chart with ranges. All prices are samples in toman.
 * ------------------------------------------------------------------ */

type Filter = "all" | Kind | "up" | "down" | "watch";
type SortKey = "price" | "ch" | null;

export function RatesBoard({ onConvert }: { onConvert: (c: Code) => void }) {
  const t = useT();
  const lang = useSiteLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: null, dir: "desc" });
  const [watch, setWatch] = useState<string[]>(["USD"]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = RATES.filter((r) => {
      if (filter === "up" && r.ch < 0) return false;
      if (filter === "down" && r.ch >= 0) return false;
      if (filter === "watch" && !watch.includes(r.c)) return false;
      if ((filter === "cur" || filter === "gold" || filter === "coin") && r.k !== filter) return false;
      return !needle || r.en.toLowerCase().includes(needle) || r.fa.includes(q.trim()) || r.c.toLowerCase().includes(needle);
    });
    if (sort.key) {
      const k = sort.key;
      list = [...list].sort((a, b) => (sort.dir === "asc" ? a[k] - b[k] : b[k] - a[k]));
    }
    return list;
  }, [filter, q, sort, watch]);

  const toggleSort = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }));
  const filters: Array<[Filter, string]> = [
    ["all", t({ en: "All", fa: "همه" })],
    ["cur", t({ en: "Currencies", fa: "ارزها" })],
    ["coin", t({ en: "Digital coins", fa: "رمزارزها" })],
    ["gold", t({ en: "Gold", fa: "طلا" })],
    ["up", t({ en: "Rising", fa: "در حال رشد" })],
    ["down", t({ en: "Falling", fa: "در حال افت" })],
    ["watch", t({ en: "Watching", fa: "دیده‌بانی" })],
  ];

  return (
    <Stack gap={6}>
      <Row gap={4} justify="space-between" wrap>
        <Row gap={2} wrap role="group" aria-label={t({ en: "Filter the board", fa: "فیلتر جدول" })}>
          {filters.map(([v, l]) => (
            <Chip key={v} selected={filter === v} onClick={() => setFilter(v)}>
              {l}
            </Chip>
          ))}
        </Row>
        <Box style={{ width: "min(100%, 300px)" }}>
          <Input variant="filled" size="sm" icon="search" label={t({ en: "Search a name or code", fa: "جست‌وجوی نام یا نماد" })} hideLabel required placeholder={t({ en: "Search a name or code", fa: "جست‌وجوی نام یا نماد" })} value={q} onChange={(e) => setQ(e.target.value)} />
        </Box>
      </Row>
      <Table label={t({ en: "Prices in toman", fa: "قیمت‌ها به تومان" })}>
        <THead>
          <Tr>
            <Th>{t({ en: "Name", fa: "نام" })}</Th>
            <Th style={{ textAlign: "end" }} sorted={sort.key === "price" ? sort.dir : undefined} onSort={() => toggleSort("price")}>
              {t({ en: "Price, toman", fa: "قیمت (تومان)" })}
            </Th>
            <Th style={{ textAlign: "end" }} sorted={sort.key === "ch" ? sort.dir : undefined} onSort={() => toggleSort("ch")}>
              {t({ en: "24 h", fa: "۲۴ ساعت" })}
            </Th>
            <Th>{t({ en: "7 days", fa: "۷ روز" })}</Th>
            <Th>
              <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t({ en: "Action", fa: "اقدام" })}</span>
            </Th>
          </Tr>
        </THead>
        <TBody>
          {rows.map((r) => {
            const h = history(r.c, r.price, 7, 0.01);
            const on = watch.includes(r.c);
            return (
              <Tr key={r.c}>
                <Td>
                  <Row gap={3} style={{ flexWrap: "nowrap" }}>
                    <Button variant="ghost" size="xs" aria-pressed={on} aria-label={on ? t({ en: `Stop watching ${r.en}`, fa: `حذف ${r.fa} از دیده‌بانی` }) : t({ en: `Watch ${r.en}`, fa: `افزودن ${r.fa} به دیده‌بانی` })} onClick={() => setWatch((w) => (on ? w.filter((x) => x !== r.c) : [...w, r.c]))}>
                      <Icon name="star" style={on ? ({ "--n-icon-fill": 1 } as CSSProperties) : undefined} />
                    </Button>
                    <Flag code={r.flag} name={r[lang]} />
                    <Stack gap={0}>
                      <Text variant="strong" as="span" style={{ whiteSpace: "nowrap" }}>
                        {r[lang]}
                      </Text>
                      <Text variant="caption" as="span" dir="ltr">
                        {r.c}
                      </Text>
                    </Stack>
                  </Row>
                </Td>
                <Td style={{ textAlign: "end", whiteSpace: "nowrap" }}>
                  <Text variant="strong" as="span">
                    {fmt(r.price, 0, lang)}
                  </Text>
                </Td>
                <Td style={{ textAlign: "end", whiteSpace: "nowrap" }}>
                  <Badge variant={r.ch >= 0 ? "success" : "danger"}>
                    <Icon name={r.ch >= 0 ? "arrow-up" : "arrow-down"} />
                    <span dir="ltr">{pct(r.ch, lang).replace(/^[+−]/, "")}</span>
                    <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{r.ch >= 0 ? t({ en: "up", fa: "افزایش" }) : t({ en: "down", fa: "کاهش" })}</span>
                  </Badge>
                </Td>
                <Td>
                  <Box style={{ width: 120 }} dir="ltr">
                    <Chart kind="spark" label={t({ en: `${r.en}, last 7 days`, fa: `${r.fa}، هفت روز اخیر` })} series={[{ name: r.c, data: h, color: r.ch >= 0 ? 4 : 5 }]} min={Math.min(...h) * 0.998} legend={false} />
                  </Box>
                </Td>
                <Td style={{ textAlign: "end" }}>
                  {r.k === "cur" ? (
                    <Button variant="soft" size="sm" href="#calc" onClick={() => onConvert(r.c as Code)}>
                      {t({ en: "Convert", fa: "تبدیل" })}
                    </Button>
                  ) : (
                    <Button variant="soft" size="sm" href="#chart">
                      {t({ en: "Chart", fa: "نمودار" })}
                    </Button>
                  )}
                </Td>
              </Tr>
            );
          })}
        </TBody>
      </Table>
      {rows.length === 0 ? (
        <EmptyState
          icon="search"
          title={filter === "watch" ? t({ en: "Your watch list is empty", fa: "فهرست دیده‌بانی خالی است" }) : t({ en: "Nothing matches that search", fa: "چیزی با این جست‌وجو پیدا نشد" })}
          description={filter === "watch" ? t({ en: "Tap the star beside a name to follow it here.", fa: "ستارهٔ کنار هر نام را بزنید تا این‌جا دنبالش کنید." }) : t({ en: "Try a currency code such as USD, or clear the filter.", fa: "نماد یک ارز مثل USD را امتحان کنید یا فیلتر را بردارید." })}
          actions={
            <Button variant="soft" size="sm" onClick={() => { setQ(""); setFilter("all"); }}>
              {t({ en: "Show everything", fa: "نمایش همه" })}
            </Button>
          }
        />
      ) : null}
    </Stack>
  );
}

/* ---------------- price chart ---------------- */

const RANGES = { "1w": 7, "1m": 30, "6m": 180, "1y": 365 } as const;
type Range = keyof typeof RANGES;

export function RateChart() {
  const t = useT();
  const lang = useSiteLang();
  const [code, setCode] = useState<string>("USD");
  const [range, setRange] = useState<Range>("1m");
  const row = RATES.find((r) => r.c === code)!;
  const n = RANGES[range];
  const full = useMemo(() => history(`${code}-y`, row.price, 365, 0.006), [code, row.price]);
  const data = full.slice(-n);
  // Long ranges are thinned to about 60 points; the last point is always today's price.
  const step = Math.max(1, Math.floor(n / 60));
  const pts = data.filter((_, i) => (data.length - 1 - i) % step === 0);
  const days = daysBack(n).filter((_, i) => (n - 1 - i) % step === 0);
  const hi = Math.max(...data);
  const lo = Math.min(...data);
  const ch = ((data.at(-1)! - data[0]) / data[0]) * 100;
  const opts = RATES.filter((r) => r.k !== "coin").map((r) => ({ value: r.c, label: r[lang] }));

  return (
    <Card nid="rate-chart" size="lg">
      <CardBody>
        <Stack gap={6}>
          <Row justify="space-between" align="flex-start" gap={4} wrap>
            <Stack gap={1}>
              <Heading variant="h4" as="p">
                {fmt(row.price, 0, lang)} {t({ en: "toman", fa: "تومان" })}
              </Heading>
              <Row gap={2}>
                <Badge variant={ch >= 0 ? "success" : "danger"}>
                  <Icon name={ch >= 0 ? "arrow-up" : "arrow-down"} />
                  <span dir="ltr">{pct(ch, lang).replace(/^[+−]/, "")}</span>
                </Badge>
                <Text variant="caption" as="span">
                  {t({ en: "Sample history", fa: "سابقهٔ نمونه" })}
                </Text>
              </Row>
            </Stack>
            <Box style={{ minWidth: 180 }}>
              <Select variant="filled" size="sm" label={t({ en: "Price of", fa: "قیمت" })} hideLabel required options={opts} value={code} onValueChange={setCode} />
            </Box>
          </Row>
          <Box dir="ltr">
            <Chart
              kind="line"
              height={300}
              label={t({ en: `${row.en} in toman, ${n} days`, fa: `${row.fa} به تومان، ${fmt(n, 0, "fa")} روز` })}
              series={[{ name: row[lang], data: pts, color: 1 }]}
              labels={days.map((d) => dayLabel(d, lang))}
              min={lo - (hi - lo) * 0.15}
              formatValue={(v) => fmt(v, 0, lang)}
              legend={false}
            />
          </Box>
          <SegmentedControl
            label={t({ en: "Range", fa: "بازهٔ زمانی" })}
            value={range}
            onValueChange={setRange}
            options={[
              { value: "1w", label: t({ en: "1W", fa: "۱ هفته" }) },
              { value: "1m", label: t({ en: "1M", fa: "۱ ماه" }) },
              { value: "6m", label: t({ en: "6M", fa: "۶ ماه" }) },
              { value: "1y", label: t({ en: "1Y", fa: "۱ سال" }) },
            ]}
          />
          <Text>
            {t({ en: "Highest", fa: "بیشترین" })} <Text as="strong" variant="strong">{fmt(hi, 0, lang)}</Text> · {t({ en: "Lowest", fa: "کمترین" })} <Text as="strong" variant="strong">{fmt(lo, 0, lang)}</Text>
          </Text>
        </Stack>
      </CardBody>
    </Card>
  );
}

/* ---------------- 30 and 90 days ---------------- */

export function StatsTable() {
  const t = useT();
  const lang = useSiteLang();
  const full = history("USD-y", 100000, 365, 0.006);
  const col = (n: number) => {
    const d = full.slice(-n);
    return { hi: Math.max(...d), lo: Math.min(...d), avg: d.reduce((a, b) => a + b, 0) / d.length, ch: ((d.at(-1)! - d[0]) / d[0]) * 100 };
  };
  const a = col(30);
  const b = col(90);
  const rows: Array<[string, (c: typeof a) => ReactNode]> = [
    [t({ en: "Highest", fa: "بیشترین" }), (c) => fmt(c.hi, 0, lang)],
    [t({ en: "Lowest", fa: "کمترین" }), (c) => fmt(c.lo, 0, lang)],
    [t({ en: "Average", fa: "میانگین" }), (c) => fmt(c.avg, 0, lang)],
    [t({ en: "Change", fa: "تغییر" }), (c) => <Badge variant={c.ch >= 0 ? "success" : "danger"}><Icon name={c.ch >= 0 ? "arrow-up" : "arrow-down"} /><span dir="ltr">{pct(c.ch, lang).replace(/^[+−]/, "")}</span></Badge>],
  ];
  return (
    <Table label={t({ en: "Dollar in toman, 30 and 90 days", fa: "دلار به تومان، ۳۰ و ۹۰ روز" })}>
      <THead>
        <Tr>
          <Th>{t({ en: "Dollar in toman", fa: "دلار به تومان" })}</Th>
          <Th style={{ textAlign: "end" }}>{t({ en: "30 days", fa: "۳۰ روز" })}</Th>
          <Th style={{ textAlign: "end" }}>{t({ en: "90 days", fa: "۹۰ روز" })}</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map(([l, f]) => (
          <Tr key={l}>
            <Td>
              <Text variant="strong" as="span">{l}</Text>
            </Td>
            <Td style={{ textAlign: "end" }}>{f(a)}</Td>
            <Td style={{ textAlign: "end" }}>{f(b)}</Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}


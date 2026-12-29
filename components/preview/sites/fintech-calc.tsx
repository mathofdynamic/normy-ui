"use client";

import { useMemo, useState } from "react";
import { Alert, Avatar, Badge, Box, Button, Card, CardBody, CardFooter, Divider, Grid, Input, Link, Row, Select, Stack, Text } from "@/components/normy";
import { Icon } from "@/components/normy/icon";
import { useSiteLang, useT } from "@/components/preview/site-lang";
import { CODES, CUR, LIMIT_TOMAN, PROVIDERS, fmt, parseAmount, quote, type Code } from "./fintech-data";

/* ------------------------------------------------------------------ *
 * The money tools of the fintech home: the transfer calculator (both
 * amounts editable, fee inside the total) and the cost comparison bars.
 * ------------------------------------------------------------------ */

export function Flag({ code, size = "sm", name }: { code: string; size?: string; name?: string }) {
  return <Avatar size={size} name={name ?? code} src={`/sites/fintech/flags/${code}.svg`} />;
}

function useCurOptions() {
  const lang = useSiteLang();
  return CODES.map((c) => ({
    value: c,
    label: (
      <Row gap={2} as="span">
        <Flag code={c} size="xs" />
        {CUR[c].short[lang]}
      </Row>
    ),
  }));
}

type Check = { kind: "ok" } | { kind: "empty" } | { kind: "nan" } | { kind: "low" } | { kind: "high" } | { kind: "same" };

function check(amount: number | null, from: Code, to: Code, fee: number): Check {
  if (from === to) return { kind: "same" };
  if (amount === null) return { kind: "empty" };
  if (Number.isNaN(amount)) return { kind: "nan" };
  if (amount <= fee) return { kind: "low" };
  if (amount * CUR[from].unit > LIMIT_TOMAN) return { kind: "high" };
  return { kind: "ok" };
}

export function TransferCalc({ from, setFrom, to, setTo }: { from: Code; setFrom: (c: Code) => void; to: Code; setTo: (c: Code) => void }) {
  const t = useT();
  const lang = useSiteLang();
  const opts = useCurOptions();
  // The field the visitor typed into wins; the other one is computed.
  const [side, setSide] = useState<"send" | "get">("send");
  const [text, setText] = useState(() => fmt(lang === "fa" ? 50000000 : 1000, 0, lang));
  const typed = parseAmount(text);

  const r = quote(1, from, to);
  const send = side === "send" ? typed : typed === null || Number.isNaN(typed) ? typed : (typed / r.mid + PROVIDERS[0].fixedBase / CUR[from].unit) / (1 - PROVIDERS[0].pct / 100);
  const q = send === null || Number.isNaN(send) ? null : quote(send, from, to);
  const fee = q?.fee ?? PROVIDERS[0].fixedBase / CUR[from].unit;
  const state = check(send, from, to, fee);
  const sendText = side === "send" ? text : q ? fmt(send ?? 0, CUR[from].d, lang) : "";
  const getText = side === "get" ? text : q && state.kind === "ok" ? fmt(q.get, CUR[to].d, lang) : fmt(0, CUR[to].d, lang);

  const err: Record<Check["kind"], string | null> = {
    ok: null,
    empty: t({ en: "Type an amount to see the cost.", fa: "مبلغ را بنویسید تا هزینه را ببینید." }),
    nan: t({ en: "Use digits only, for example 1,000.", fa: "فقط عدد بنویسید؛ مثلاً ۱٬۰۰۰." }),
    low: t({ en: "The amount must be larger than the fee.", fa: "مبلغ باید از کارمزد بیشتر باشد." }),
    high: t({ en: "That is above the limit of one transfer (sample: 5 billion toman).", fa: "این مبلغ از سقف یک انتقال بیشتر است (نمونه: ۵ میلیارد تومان)." }),
    same: t({ en: "Choose two different currencies.", fa: "دو ارز متفاوت انتخاب کنید." }),
  };
  const inv = r.mid < 0.01;
  const [ra, rb, rv] = inv ? [to, from, 1 / r.mid] : [from, to, r.mid];
  const rateText = `${fmt(1, 0, lang)} ${CUR[ra].short[lang]} = ${fmt(rv, rv >= 1000 ? 0 : 4, lang)} ${CUR[rb].short[lang]}`;

  return (
    <Card nid="transfer-tool" as="section" aria-label={t({ en: "Transfer calculator", fa: "ماشین‌حساب انتقال" })}>
      <CardBody>
        <Stack gap={5}>
          <Row justify="flex-end">
            <Badge>
              <Icon name="chart-line" />
              <span>{rateText}</span>
            </Badge>
          </Row>
          <Stack gap={2}>
            <Text variant="label">
              {t({ en: "You send exactly", fa: "مبلغی که می‌فرستید" })}
            </Text>
            <Row gap={4} justify="space-between">
              <Box style={{ flex: "0 0 auto", minWidth: 120 }}>
                <Select variant="filled" size="sm" label={t({ en: "Currency you send", fa: "ارز مبدأ" })} hideLabel required options={opts} value={from} onValueChange={(v) => setFrom(v as Code)} />
              </Box>
              <Box style={{ flex: "1 1 0", minWidth: 0 }}>
                <Input id="fin-send" variant="underline" label={t({ en: "Amount you send", fa: "مبلغ ارسالی" })} hideLabel required inputMode="decimal" dir="ltr" value={sendText} onChange={(e) => { setSide("send"); setText(e.target.value); }} />
              </Box>
            </Row>
            <Alert variant="info" size="sm" icon="tag">
              {t({ en: "Sample rate, not an offer. Large transfers cost less.", fa: "نرخ نمونه است، نه پیشنهاد قطعی. کارمزد مبلغ‌های بزرگ کمتر است." })}
            </Alert>
          </Stack>
          <Stack gap={2}>
            <Text variant="label">
              {t({ en: "Recipient gets", fa: "مبلغی که گیرنده می‌گیرد" })}
            </Text>
            <Row gap={4} justify="space-between">
              <Box style={{ flex: "0 0 auto", minWidth: 120 }}>
                <Select variant="filled" size="sm" label={t({ en: "Currency they get", fa: "ارز مقصد" })} hideLabel required options={opts} value={to} onValueChange={(v) => setTo(v as Code)} />
              </Box>
              <Box style={{ flex: "1 1 0", minWidth: 0 }}>
                <Input id="fin-get" variant="underline" label={t({ en: "Amount they get", fa: "مبلغ دریافتی" })} hideLabel required inputMode="decimal" dir="ltr" value={getText} onChange={(e) => { setSide("get"); setText(e.target.value); }} error={err[state.kind] ?? undefined} />
              </Box>
            </Row>
          </Stack>
          <Divider />
          <Row gap={3}>
            <Box nid="ic">
              <Icon name="credit-card" />
            </Box>
            <Stack gap={0}>
              <Text variant="caption">{t({ en: "Paid by", fa: "روش پرداخت" })}</Text>
              <Text variant="strong">{t({ en: "Bank transfer or card", fa: "کارت بانکی یا حساب" })}</Text>
            </Stack>
          </Row>
          <Row gap={3}>
            <Box nid="ic">
              <Icon name="file" />
            </Box>
            <Stack gap={0} style={{ flex: 1 }}>
              <Text variant="caption">{t({ en: "Total fees", fa: "کل کارمزد" })}</Text>
              <Text variant="strong">{t({ en: "Included in the amount", fa: "داخل همین مبلغ" })}</Text>
            </Stack>
            <Link href="#plans" variant="default">
              <Text as="span" variant="small">
                {fmt(fee, CUR[from].d, lang)} {CUR[from].short[lang]}
              </Text>
            </Link>
          </Row>
          <Button href="#app" size="lg" style={{ width: "100%" }} disabled={state.kind !== "ok"}>
            {t({ en: "Send money", fa: "ارسال پول" })}
          </Button>
        </Stack>
      </CardBody>
    </Card>
  );
}

/* ---------------- cost comparison ---------------- */

export function CompareCard() {
  const t = useT();
  const lang = useSiteLang();
  const opts = useCurOptions();
  const [text, setText] = useState(() => fmt(1000, 0, lang));
  const [from, setFrom] = useState<Code>("USD");
  const [to, setTo] = useState<Code>("EUR");
  const amount = parseAmount(text);
  const ok = amount !== null && !Number.isNaN(amount) && from !== to && amount > 0;

  const rows = useMemo(() => {
    if (!ok) return [];
    return PROVIDERS.map((p) => ({ p, q: quote(amount!, from, to, p) })).sort((a, b) => b.q.get - a.q.get);
  }, [ok, amount, from, to]);
  const best = rows[0]?.q.get || 1;

  return (
    <Card nid="compare-tool" variant="raised" as="section" aria-label={t({ en: "Cost comparison", fa: "مقایسهٔ هزینه" })}>
      <CardBody>
        <Stack gap={6}>
          <Grid cols={{ base: 1, md: 3 }} gap={5}>
            <Input variant="filled" size="lg" label={t({ en: "You send", fa: "مبلغ ارسالی" })} required inputMode="decimal" dir="ltr" value={text} onChange={(e) => setText(e.target.value)} error={!ok ? (from === to ? t({ en: "Choose two different currencies.", fa: "دو ارز متفاوت انتخاب کنید." }) : t({ en: "Type an amount in digits.", fa: "مبلغ را با عدد بنویسید." })) : undefined} />
            <Select variant="filled" label={t({ en: "From", fa: "از" })} required options={opts} value={from} onValueChange={(v) => setFrom(v as Code)} />
            <Select variant="filled" label={t({ en: "To", fa: "به" })} required options={opts} value={to} onValueChange={(v) => setTo(v as Code)} />
          </Grid>
          <Stack gap={3} aria-live="polite">
            <Text variant="caption" style={{ textAlign: "end" }}>
              {t({ en: "Recipient gets", fa: "گیرنده دریافت می‌کند" })}
            </Text>
            {rows.map(({ p, q }) => {
              const w = Math.max(48, 100 - ((best - q.get) / best) * 850);
              return (
                <Box key={p.mark} nid="bar" variant={p.us ? "accent" : "sunken"} style={{ width: `${w}%` }}>
                  <Row gap={3} justify="space-between">
                    <Row gap={3}>
                      <Avatar size="md" name={p.mark} />
                      <Stack gap={0}>
                        <Text variant="strong">{p[lang]}</Text>
                        <Text variant="caption">
                          <Badge variant={p.us ? "neutral" : "danger"} nid="cost">
                            {fmt(q.cost, CUR[from].d, lang)} {CUR[from].short[lang]}
                          </Badge>{" "}
                          {t({ en: "in total cost", fa: "هزینهٔ کل" })}
                        </Text>
                      </Stack>
                    </Row>
                    <Text variant="strong" style={{ whiteSpace: "nowrap" }}>
                      {fmt(q.get, CUR[to].d, lang)} {CUR[to].short[lang]}
                    </Text>
                  </Row>
                </Box>
              );
            })}
          </Stack>
        </Stack>
      </CardBody>
      <CardFooter>
        <Text variant="caption" as="span">
          {t({ en: "Sample providers and prices", fa: "ارائه‌دهنده‌ها و قیمت‌ها نمونه‌اند" })}
        </Text>
      </CardFooter>
    </Card>
  );
}

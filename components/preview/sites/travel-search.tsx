"use client";

import { useState } from "react";
import { Box, Button, Chip, Divider, Icon, IconButton, Input, Popover, Row, SegmentedControl, Stack, Text } from "@/components/normy";
import { faDigits, useSiteLang, useT } from "@/components/preview/site-lang";

/* ------------------------------------------------------------------ *
 * The long pill search: a switch for what is searched, then one bar
 * split 1.9 : 1 : 1 into place, dates and guests, ending in a round
 * accent button. On phones only the place field stays.
 * ------------------------------------------------------------------ */

export const SEARCH_LAYOUT = `
[data-tr=search]{width:min(848px,100%);margin-inline:auto;display:flex;align-items:center;height:72px;padding-inline-end:11px;text-align:start}
[data-tr=part]{display:flex;align-items:center;gap:10px;height:70px;flex:1 1 0;min-width:0;padding-inline:16px;white-space:nowrap}
[data-tr=part] > *{min-width:0}
[data-tr=part][data-where]{flex:1.9 1 0;padding-inline-start:28px}
[data-tr=part] [data-n=input]{flex:1;height:100%}
[data-tr=part] [data-n=input] [data-n-part="input.control"]{height:100%}
[data-tr=part] [data-n=button]{width:100%;justify-content:flex-start;padding-inline:0}
[data-tr=sep]{align-self:stretch;margin-block:12px}
[data-tr=go]{flex:none;margin-inline-start:8px}
@media (max-width:860px){
  [data-tr=search]{height:64px;padding-inline-end:7px}
  [data-tr=part]:not([data-where]),[data-tr=sep]{display:none}
  [data-tr=part][data-where]{padding-inline-start:20px;height:62px}
}
`;

export function TravelSearch() {
  const t = useT();
  const lang = useSiteLang();
  const n = (v: number) => (lang === "fa" ? faDigits(v) : String(v));
  const [mode, setMode] = useState<"stay" | "ticket" | "tour">("stay");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [when, setWhen] = useState<string | null>(null);
  const guests = adults + children;

  const ranges =
    lang === "fa"
      ? ["همین آخر هفته", "۱۸ تا ۲۱ دی، ۳ شب", "۲۵ تا ۲۸ دی، ۳ شب", "نوروز ۱۴۰۶"]
      : ["This weekend", "Jan 9 – 12, 3 nights", "Jan 16 – 19, 3 nights", "Easter week"];

  const step = (label: string, hint: string, v: number, set: (x: number) => void, min: number) => (
    <Row justify="space-between" gap={4}>
      <Stack gap={0}>
        <Text variant="strong" as="span">
          {label}
        </Text>
        <Text variant="small" as="span">
          {hint}
        </Text>
      </Stack>
      <Row gap={2}>
        <IconButton icon="minus" label={t({ en: "Fewer", fa: "کمتر" })} variant="outline" size="sm" disabled={v <= min} onClick={() => set(v - 1)} />
        <Text as="span" variant="strong" style={{ minWidth: 24, textAlign: "center" }}>
          {n(v)}
        </Text>
        <IconButton icon="plus" label={t({ en: "More", fa: "بیشتر" })} variant="outline" size="sm" onClick={() => set(v + 1)} />
      </Row>
    </Row>
  );

  return (
    <Stack gap={0} align="center">
      <style>{SEARCH_LAYOUT}</style>
      <SegmentedControl
        label={t({ en: "What to search", fa: "جست‌وجوی چه چیزی" })}
        value={mode}
        onValueChange={setMode}
        options={[
          { value: "stay", label: t({ en: "Stays", fa: "اقامتگاه" }) },
          { value: "ticket", label: t({ en: "Tickets", fa: "بلیط" }) },
          { value: "tour", label: t({ en: "Tours", fa: "تور" }) },
        ]}
      />
      <div style={{ height: 14 }} />
      <Box as="form" role="search" nid="travel-search" data-tr="search" onSubmit={(e) => e.preventDefault()}>
        <div data-tr="part" data-where="">
          <Icon name="map-pin" />
          <Input
            nid="travel-where"
            label={mode === "ticket" ? t({ en: "From", fa: "مبدأ" }) : t({ en: "Where to?", fa: "کجا می‌روید؟" })}
            hideLabel
            placeholder={mode === "ticket" ? t({ en: "From", fa: "مبدأ" }) : t({ en: "Where to?", fa: "کجا می‌روید؟" })}
            autoComplete="off"
          />
        </div>
        <Divider variant="vertical" data-tr="sep" />
        <div data-tr="part">
          <Popover
            trigger={
              <Button variant="ghost" nid="travel-part" icon="calendar">
                {when ?? t({ en: "Add dates", fa: "انتخاب تاریخ" })}
              </Button>
            }
            title={t({ en: "When are you going?", fa: "کی سفر می‌کنید؟" })}
          >
            <Row gap={2} wrap>
              {ranges.map((r) => (
                <Chip key={r} selected={when === r} onClick={() => setWhen(r)}>
                  {r}
                </Chip>
              ))}
            </Row>
          </Popover>
        </div>
        <Divider variant="vertical" data-tr="sep" />
        <div data-tr="part">
          <Popover
            trigger={
              <Button variant="ghost" nid="travel-part" icon="users">
                {lang === "fa" ? `${n(guests)} نفر` : `${guests} ${guests === 1 ? "guest" : "guests"}`}
              </Button>
            }
            title={t({ en: "Who is coming?", fa: "چند نفر هستید؟" })}
          >
            <Stack gap={4}>
              {step(t({ en: "Adults", fa: "بزرگسال" }), t({ en: "Ages 13 or above", fa: "۱۲ سال به بالا" }), adults, setAdults, 1)}
              <Divider />
              {step(t({ en: "Children", fa: "کودک" }), t({ en: "Ages 2 to 12", fa: "۲ تا ۱۲ سال" }), children, setChildren, 0)}
            </Stack>
          </Popover>
        </div>
        <IconButton type="submit" icon="search" variant="solid" nid="travel-go" label={t({ en: "Search", fa: "جست‌وجو" })} data-tr="go" />
      </Box>
    </Stack>
  );
}

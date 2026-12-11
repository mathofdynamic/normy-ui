"use client";

import * as RMenu from "@radix-ui/react-dropdown-menu";
import { Children, Fragment, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/normy/icon";

/* ------------------------------------------------------------------ *
 * Studio menus. One look for every menu and dropdown in the Studio, in
 * light and dark, instead of the browser's native lists (which ignore the
 * theme on Windows and Linux).
 *
 * <Pick> is a drop-in for <select>: same value / onChange / <option> /
 * <optgroup> children, so call sites read exactly like a native select.
 * ------------------------------------------------------------------ */

interface Opt {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}
interface Group {
  label?: string;
  options: Opt[];
}

type OptionEl = ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>;
type GroupEl = ReactElement<{ label?: string; children?: ReactNode }>;

function readOptions(children: ReactNode): Group[] {
  const groups: Group[] = [];
  let loose: Group | null = null;
  const toOpt = (el: OptionEl): Opt => ({ value: String(el.props.value ?? (typeof el.props.children === "string" ? el.props.children : "")), label: el.props.children, disabled: el.props.disabled });
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      if (child.type === "optgroup") {
        loose = null;
        const g: Group = { label: (child as GroupEl).props.label, options: [] };
        Children.forEach((child as GroupEl).props.children, (o) => {
          if (isValidElement(o) && o.type === "option") g.options.push(toOpt(o as OptionEl));
        });
        groups.push(g);
      } else if (child.type === "option") {
        if (!loose) {
          loose = { options: [] };
          groups.push(loose);
        }
        loose.options.push(toOpt(child as OptionEl));
      } else if (child.type === Fragment) {
        walk((child.props as { children?: ReactNode }).children);
      }
    });
  walk(children);
  return groups;
}

export interface PickProps {
  value?: string | number;
  onChange: (e: { target: { value: string } }) => void;
  children: ReactNode;
  "aria-label"?: string;
  className?: string;
  title?: string;
  style?: CSSProperties;
  disabled?: boolean;
  /** Shown when the value matches no option. */
  placeholder?: string;
  icon?: IconName;
  align?: "start" | "end" | "center";
}

/** A themed replacement for a native <select>. */
export function Pick({ value, onChange, children, className = "st-in", title, style, disabled, placeholder = "Choose…", icon, align = "start", ...aria }: PickProps) {
  const groups = readOptions(children);
  const v = String(value ?? "");
  const current = groups.flatMap((g) => g.options).find((o) => o.value === v);
  return (
    <RMenu.Root modal={false}>
      <RMenu.Trigger asChild disabled={disabled}>
        <button type="button" className={`st-pick ${className}`} aria-label={aria["aria-label"]} title={title} style={style} data-empty={current ? undefined : ""}>
          {icon ? <Icon name={icon} /> : null}
          <span className="st-pick-value">{current?.label ?? placeholder}</span>
          <span className="st-pick-caret"><Icon name="chevron-down" /></span>
        </button>
      </RMenu.Trigger>
      <RMenu.Portal>
        <RMenu.Content className="st-menu" align={align} sideOffset={4} collisionPadding={8} loop>
          <RMenu.RadioGroup value={v} onValueChange={(next) => onChange({ target: { value: next } })}>
            {groups.map((g, gi) => (
              <RMenu.Group key={gi}>
                {gi > 0 ? <RMenu.Separator className="st-menu-sep" /> : null}
                {g.label ? <RMenu.Label className="st-menu-label">{g.label}</RMenu.Label> : null}
                {g.options.map((o) => (
                  <RMenu.RadioItem key={o.value} value={o.value} disabled={o.disabled} className="st-menu-item">
                    <span className="st-menu-check">
                      <RMenu.ItemIndicator>
                        <Icon name="check" />
                      </RMenu.ItemIndicator>
                    </span>
                    <span className="st-menu-text">{o.label}</span>
                  </RMenu.RadioItem>
                ))}
              </RMenu.Group>
            ))}
          </RMenu.RadioGroup>
        </RMenu.Content>
      </RMenu.Portal>
    </RMenu.Root>
  );
}

/* ---------------- action menus ---------------- */

export type MenuEntry =
  | { type?: "item"; label: ReactNode; icon?: IconName; shortcut?: string; onSelect: () => void; danger?: boolean; disabled?: boolean; checked?: boolean }
  | { type: "separator" }
  | { type: "label"; label: ReactNode }
  | { type: "sub"; label: ReactNode; icon?: IconName; items: MenuEntry[] };

function Entries({ items }: { items: MenuEntry[] }) {
  return (
    <>
      {items.map((it, i) => {
        if (it.type === "separator") return <RMenu.Separator key={i} className="st-menu-sep" />;
        if (it.type === "label") return <RMenu.Label key={i} className="st-menu-label">{it.label}</RMenu.Label>;
        if (it.type === "sub")
          return (
            <RMenu.Sub key={i}>
              <RMenu.SubTrigger className="st-menu-item">
                <span className="st-menu-check">{it.icon ? <Icon name={it.icon} /> : null}</span>
                <span className="st-menu-text">{it.label}</span>
                <span className="st-menu-kbd"><Icon name="chevron-right" /></span>
              </RMenu.SubTrigger>
              <RMenu.Portal>
                <RMenu.SubContent className="st-menu" sideOffset={4} collisionPadding={8}>
                  <Entries items={it.items} />
                </RMenu.SubContent>
              </RMenu.Portal>
            </RMenu.Sub>
          );
        return (
          <RMenu.Item key={i} className="st-menu-item" data-danger={it.danger ? "" : undefined} disabled={it.disabled} onSelect={it.onSelect}>
            <span className="st-menu-check">{it.checked ? <Icon name="check" /> : it.icon ? <Icon name={it.icon} /> : null}</span>
            <span className="st-menu-text">{it.label}</span>
            {it.shortcut ? <span className="st-menu-kbd">{it.shortcut}</span> : null}
          </RMenu.Item>
        );
      })}
    </>
  );
}

/** A themed action menu (File menu, card "⋯" menus, view options). */
export function Menu({ trigger, items, align = "start", side = "bottom" }: { trigger: ReactNode; items: MenuEntry[]; align?: "start" | "end" | "center"; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <RMenu.Root modal={false}>
      <RMenu.Trigger asChild>{trigger}</RMenu.Trigger>
      <RMenu.Portal>
        <RMenu.Content className="st-menu" align={align} side={side} sideOffset={6} collisionPadding={8} loop>
          <Entries items={items} />
        </RMenu.Content>
      </RMenu.Portal>
    </RMenu.Root>
  );
}

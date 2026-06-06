"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { formatText, t } from "@/lib/i18n";

export type CheckboxListItem = {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  description?: string | null;
};

type SearchableCheckboxListProps = {
  emptyLabel?: string;
  items: CheckboxListItem[];
  name: string;
  defaultSelectedIds?: string[];
};

export function SearchableCheckboxList({
  emptyLabel,
  items,
  name,
  defaultSelectedIds = [],
}: SearchableCheckboxListProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => new Set(defaultSelectedIds));
  const normalizedQuery = query.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!normalizedQuery) return items;

    return items.filter((item) =>
      [item.title, item.subtitle, item.badge, item.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery)),
    );
  }, [items, normalizedQuery]);

  const selectedIds = Array.from(selected);
  const resolvedEmptyLabel = emptyLabel ?? t("admin.rbac.common.emptyData");

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectVisible() {
    setSelected((current) => {
      const next = new Set(current);
      for (const item of filteredItems) next.add(item.id);
      return next;
    });
  }

  function clearVisible() {
    setSelected((current) => {
      const next = new Set(current);
      for (const item of filteredItems) next.delete(item.id);
      return next;
    });
  }

  return (
    <div className="grid gap-3">
      {selectedIds.map((id) => (
        <input key={id} name={name} type="hidden" value={id} />
      ))}
      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <Input
          aria-label={t("admin.rbac.common.searchAria")}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("admin.rbac.common.searchList")}
          prefix={<Search className="h-4 w-4" />}
          value={query}
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={selectVisible} size="sm" type="button" variant="secondary">
            {t("admin.rbac.common.selectedVisible")}
          </Button>
          <Button onClick={clearVisible} size="sm" type="button" variant="ghost">
            {t("admin.rbac.common.clearVisible")}
          </Button>
        </div>
      </div>
      <p className="subtle text-sm font-semibold">
        {formatText("admin.rbac.common.selectedSummary", {
          selected: String(selected.size),
          shown: String(filteredItems.length),
        })}
      </p>
      <div className="grid max-h-[28rem] gap-2 overflow-y-auto pr-1">
        {filteredItems.length ? (
          filteredItems.map((item) => {
            const checked = selected.has(item.id);

            return (
              <label
                className={clsx(
                  "border-line grid cursor-pointer gap-2 rounded-lg border p-3 transition hover:bg-[var(--surface)]",
                  checked &&
                    "border-[color-mix(in_srgb,var(--accent)_42%,var(--line))] bg-[color-mix(in_srgb,var(--accent)_8%,var(--card))]",
                )}
                key={item.id}
              >
                <span className="flex min-w-0 items-start gap-3">
                  <input
                    checked={checked}
                    className="mt-1 h-4 w-4 shrink-0"
                    onChange={() => toggle(item.id)}
                    type="checkbox"
                  />
                  <span className="min-w-0">
                    <span className="block font-black">{item.title}</span>
                    {item.subtitle ? (
                      <code className="mt-1 inline-block max-w-full rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs break-all">
                        {item.subtitle}
                      </code>
                    ) : null}
                    {item.description ? (
                      <span className="subtle mt-1 block text-xs leading-5">
                        {item.description}
                      </span>
                    ) : null}
                  </span>
                  {item.badge ? (
                    <span className="ml-auto shrink-0 rounded-full bg-[var(--surface)] px-2 py-1 text-xs font-black text-[var(--muted)]">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })
        ) : (
          <div className="border-line rounded-lg border p-4 text-sm font-semibold text-[var(--muted)]">
            {resolvedEmptyLabel}
          </div>
        )}
      </div>
    </div>
  );
}

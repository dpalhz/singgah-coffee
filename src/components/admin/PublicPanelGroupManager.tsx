"use client";

import { ChevronDown, Plus, Replace } from "lucide-react";
import { useMemo, useState } from "react";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";

type PublicPanelGroupManagerProps = {
  embedded?: boolean;
  groups: string[];
};

function normalizeGroup(value: string) {
  return value
    .split(/[/>]+/)
    .map((segment) => segment.trim())
    .filter(Boolean)
    .join(" / ");
}

function renameGroupPath(value: string, from: string, to: string) {
  const segments = normalizeGroup(value).split(" / ").filter(Boolean);
  const fromSegments = normalizeGroup(from).split(" / ").filter(Boolean);
  const toSegments = normalizeGroup(to).split(" / ").filter(Boolean);

  if (!segments.length || !fromSegments.length) return value;
  const match = fromSegments.every(
    (segment, index) => segments[index]?.toLowerCase() === segment.toLowerCase(),
  );

  if (!match) return value;
  return [...toSegments, ...segments.slice(fromSegments.length)].join(" / ");
}

export function PublicPanelGroupManager({
  embedded,
  groups,
}: PublicPanelGroupManagerProps) {
  const [groupOptions, setGroupOptions] = useState(groups);
  const [newGroup, setNewGroup] = useState("");
  const [renameFrom, setRenameFrom] = useState(groups[0] ?? "");
  const [renameTo, setRenameTo] = useState("");
  const sortedGroups = useMemo(
    () => Array.from(new Set(groupOptions.map(normalizeGroup).filter(Boolean))).sort(),
    [groupOptions],
  );
  const canRename = Boolean(sortedGroups.length && normalizeGroup(renameFrom) && normalizeGroup(renameTo));

  function addGroup() {
    const group = normalizeGroup(newGroup);
    if (!group) return;

    setGroupOptions((current) => Array.from(new Set([...current, group])));
    setRenameFrom(group);
    setNewGroup("");
  }

  function renameGroup() {
    const from = normalizeGroup(renameFrom);
    const to = normalizeGroup(renameTo);
    if (!from || !to) return;

    document.querySelectorAll<HTMLInputElement>('input[name^="panel_group_"]').forEach((input) => {
      const nextValue = renameGroupPath(input.value, from, to);
      if (nextValue === input.value) return;
      input.value = nextValue;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });

    setGroupOptions((current) =>
      Array.from(
        new Set(
          current
            .map((group) => renameGroupPath(group, from, to))
            .concat(to)
            .map(normalizeGroup)
            .filter(Boolean),
        ),
      ),
    );
    setRenameFrom(to);
    setRenameTo("");
  }

  return (
    <section
      className={
        embedded
          ? "border-line grid gap-5 rounded-xl border bg-[var(--surface)] p-4"
          : "card grid gap-5 p-6"
      }
    >
      <div>
        <h2 className="text-xl font-black">{t("admin.panels.groupManagerTitle")}</h2>
        <p className="subtle mt-2">{t("admin.panels.groupManagerDescription")}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border-line grid gap-3 rounded-xl border bg-[var(--surface)] p-4">
          <label className="grid gap-2 text-sm font-bold">
            <span className="subtle">{t("admin.panels.newGroup")}</span>
            <input
              className="border-line bg-page h-11 rounded-xl border px-3 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
              onChange={(event) => setNewGroup(event.target.value)}
              placeholder={t("admin.panels.groupPlaceholder")}
              value={newGroup}
            />
          </label>
          <Button
            disabled={!normalizeGroup(newGroup)}
            onClick={addGroup}
            prefix={<Plus className="h-4 w-4" />}
            type="button"
            variant="secondary"
          >
            {t("admin.panels.addGroup")}
          </Button>
        </div>

        <div className="border-line grid gap-3 rounded-xl border bg-[var(--surface)] p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold">
              <span className="subtle">{t("admin.panels.oldGroup")}</span>
              <span className="relative">
                <select
                  className="border-line bg-page h-11 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                  disabled={!sortedGroups.length}
                  onChange={(event) => setRenameFrom(event.target.value)}
                  value={renameFrom}
                >
                  {sortedGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              </span>
            </label>
            <label className="grid gap-2 text-sm font-bold">
              <span className="subtle">{t("admin.panels.newGroupName")}</span>
              <input
                className="border-line bg-page h-11 rounded-xl border px-3 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                onChange={(event) => setRenameTo(event.target.value)}
                placeholder={t("admin.panels.groupPlaceholder")}
                value={renameTo}
              />
            </label>
          </div>
          <Button
            disabled={!canRename}
            onClick={renameGroup}
            prefix={<Replace className="h-4 w-4" />}
            type="button"
            variant="secondary"
          >
            {t("admin.panels.renameGroup")}
          </Button>
        </div>
      </div>

      {sortedGroups.length ? (
        <div className="flex flex-wrap gap-2">
          {sortedGroups.map((group) => (
            <span
              className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-black"
              key={group}
            >
              {group}
            </span>
          ))}
        </div>
      ) : null}

    </section>
  );
}

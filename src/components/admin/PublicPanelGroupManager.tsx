"use client";

import { Plus, Replace } from "lucide-react";
import { useMemo, useState } from "react";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";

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
          <Field htmlFor="public-panel-new-group" label={t("admin.panels.newGroup")}>
            <Input
              id="public-panel-new-group"
              onChange={(event) => setNewGroup(event.target.value)}
              placeholder={t("admin.panels.groupPlaceholder")}
              value={newGroup}
            />
          </Field>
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
            <Field htmlFor="public-panel-old-group" label={t("admin.panels.oldGroup")}>
              <Select
                disabled={!sortedGroups.length}
                id="public-panel-old-group"
                onChange={(event) => setRenameFrom(event.target.value)}
                value={renameFrom}
              >
                {sortedGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </Select>
            </Field>
            <Field htmlFor="public-panel-new-group-name" label={t("admin.panels.newGroupName")}>
              <Input
                id="public-panel-new-group-name"
                onChange={(event) => setRenameTo(event.target.value)}
                placeholder={t("admin.panels.groupPlaceholder")}
                value={renameTo}
              />
            </Field>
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

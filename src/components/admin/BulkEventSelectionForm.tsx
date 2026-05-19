"use client";

import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatText, t } from "@/lib/i18n";
import { deleteSelectedEvents } from "@/app/admin/events/actions";

export const BULK_EVENT_DELETE_FORM_ID = "bulk-event-delete-form";

export function BulkEventSelectionForm({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedCount, setSelectedCount] = useState(0);

  function getRowCheckboxes() {
    return Array.from(containerRef.current?.querySelectorAll<HTMLInputElement>('input[name="eventIds"]') ?? []);
  }

  function updateSelectedCount() {
    setSelectedCount(getRowCheckboxes().filter((checkbox) => checkbox.checked).length);
  }

  return (
    <div
      className="grid gap-3"
      ref={containerRef}
      onChange={(event) => {
        const target = event.target as HTMLInputElement;

        if (target.dataset.selectAll === "true") {
          getRowCheckboxes().forEach((checkbox) => {
            checkbox.checked = target.checked;
          });
        }

        updateSelectedCount();
      }}
    >
      <form action={deleteSelectedEvents} id={BULK_EVENT_DELETE_FORM_ID} />
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p className="subtle text-sm">
          {selectedCount
            ? formatText("admin.events.selectedCount", { count: String(selectedCount) })
            : t("admin.events.bulkHint")}
        </p>
        <Button
          disabled={!selectedCount}
          form={BULK_EVENT_DELETE_FORM_ID}
          prefix={<Trash2 className="h-4 w-4" />}
          size="sm"
          type="submit"
          variant="danger"
        >
          {t("common.delete")}
        </Button>
      </div>
      {children}
    </div>
  );
}

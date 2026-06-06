"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

type RbacCreateModalProps = {
  children: React.ReactNode;
  description?: string;
  title: string;
  triggerLabel: string;
  triggerPrefix?: React.ReactNode;
};

export function RbacCreateModal({
  children,
  description,
  title,
  triggerLabel,
  triggerPrefix,
}: RbacCreateModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <Button onClick={() => setOpen(true)} prefix={triggerPrefix} type="button" variant="primary">
        {triggerLabel}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-[120] grid place-items-center p-4">
          <button
            aria-label={t("admin.rbac.common.closeModal")}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            type="button"
          />
          <div
            aria-modal="true"
            className="card relative z-10 grid max-h-[calc(100svh-2rem)] w-full max-w-2xl overflow-y-auto p-5 shadow-[0_24px_80px_rgba(0,0,0,0.22)]"
            role="dialog"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{title}</h2>
                {description ? <p className="subtle mt-1 text-sm">{description}</p> : null}
              </div>
              <Button
                aria-label={t("admin.rbac.common.closeModal")}
                onClick={() => setOpen(false)}
                prefix={<X className="h-4 w-4" />}
                size="icon"
                type="button"
                variant="ghost"
              />
            </div>
            {children}
          </div>
        </div>
      ) : null}
    </>
  );
}

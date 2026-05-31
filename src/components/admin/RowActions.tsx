"use client";

import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import clsx from "clsx";

export type RowAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "danger";
  /** Server action form */
  action?: string | ((formData: FormData) => void | Promise<void>);
};

type RowActionsProps = {
  actions: RowAction[];
  className?: string;
};

export function RowActions({ actions, className }: RowActionsProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (!actions.length) return null;

  return (
    <div ref={ref} className={clsx("relative inline-flex", className)}>
      <button
        aria-label="Aksi"
        className="grid h-8 w-8 place-items-center rounded-lg transition hover:bg-[var(--surface)]"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        type="button"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open ? (
        <div className="absolute top-full right-0 z-50 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] py-1 shadow-lg">
          {actions.map((action, i) => {
            const baseClass =
              "flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium transition hover:bg-[var(--surface)]";
            const dangerClass = action.variant === "danger" ? "text-[var(--danger-ink)]" : "";

            if (action.action) {
              return (
                <form
                  key={i}
                  action={action.action}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className={clsx(baseClass, dangerClass)}
                    onClick={() => setOpen(false)}
                    type="submit"
                  >
                    {action.label}
                  </button>
                </form>
              );
            }

            if (action.href) {
              return (
                <a
                  key={i}
                  className={clsx(baseClass, dangerClass)}
                  href={action.href}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(false);
                  }}
                  rel={action.href.startsWith("http") ? "noreferrer" : undefined}
                  target={action.href.startsWith("http") ? "_blank" : undefined}
                >
                  {action.label}
                </a>
              );
            }

            return (
              <button
                key={i}
                className={clsx(baseClass, dangerClass)}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  action.onClick?.();
                }}
                type="button"
              >
                {action.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

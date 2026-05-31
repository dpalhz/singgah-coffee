"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

const MENU_WIDTH = 176;
const MENU_GAP = 6;
const VIEWPORT_PADDING = 8;
const ACTION_ROW_HEIGHT = 36;
const MENU_VERTICAL_PADDING = 8;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function RowActions({ actions, className }: RowActionsProps) {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ left: number; top: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setMenuPosition(null);
  }, []);

  const updateMenuPosition = useCallback(() => {
    const trigger = ref.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuHeight = actions.length * ACTION_ROW_HEIGHT + MENU_VERTICAL_PADDING;
    const availableBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
    const opensUp = availableBelow < menuHeight && rect.top > menuHeight;
    const maxLeft = window.innerWidth - MENU_WIDTH - VIEWPORT_PADDING;
    const maxTop = window.innerHeight - menuHeight - VIEWPORT_PADDING;
    const preferredTop = opensUp ? rect.top - menuHeight - MENU_GAP : rect.bottom + MENU_GAP;

    setMenuPosition({
      left: clamp(rect.right - MENU_WIDTH, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, maxLeft)),
      top: clamp(preferredTop, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, maxTop)),
    });
  }, [actions.length]);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      if (!ref.current?.contains(target) && !menuRef.current?.contains(target)) {
        closeMenu();
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeMenu();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [closeMenu, open, updateMenuPosition]);

  if (!actions.length) return null;

  return (
    <div ref={ref} className={clsx("relative inline-flex", className)}>
      <button
        aria-label="Aksi"
        className="grid h-8 w-8 place-items-center rounded-lg transition hover:bg-[var(--surface)]"
        onClick={(e) => {
          e.stopPropagation();
          if (open) {
            closeMenu();
            return;
          }

          updateMenuPosition();
          setOpen(true);
        }}
        type="button"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open && menuPosition && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed z-[100] w-44 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] py-1 text-[var(--foreground)] shadow-[0_18px_48px_var(--shadow)]"
              ref={menuRef}
              style={{ left: menuPosition.left, top: menuPosition.top }}
            >
              {actions.map((action, i) => {
                const baseClass =
                  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium transition hover:bg-[var(--surface)]";
                const dangerClass = action.variant === "danger" ? "text-[var(--danger-ink)]" : "";

                if (action.action) {
                  return (
                    <form key={i} action={action.action} onClick={(e) => e.stopPropagation()}>
                      <button
                        className={clsx(baseClass, dangerClass)}
                        onClick={closeMenu}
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
                        closeMenu();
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
                      closeMenu();
                      action.onClick?.();
                    }}
                    type="button"
                  >
                    {action.label}
                  </button>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

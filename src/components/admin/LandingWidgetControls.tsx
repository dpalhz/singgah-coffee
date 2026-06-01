"use client";

import { GripVertical, Eye, EyeOff, LayoutTemplate, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type DragEvent, type ReactNode } from "react";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";
import type {
  LandingWidgetKey,
  LandingWidgetTemplateConfig,
  LandingWidgetTemplateKey,
} from "@/lib/landing-widgets";

type ToggleLandingWidgetAction = (widgetKey: LandingWidgetKey, isEnabled: boolean) => Promise<void>;

type ReorderLandingWidgetsAction = (widgetKeys: LandingWidgetKey[]) => Promise<void>;

type UpdateLandingWidgetTemplateAction = (
  widgetKey: LandingWidgetKey,
  templateKey: LandingWidgetTemplateKey,
) => Promise<void>;

const TEMPLATE_PREVIEW_CANVAS_WIDTH = 1200;

function closestWidgetItem(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  return target.closest<HTMLElement>("[data-landing-widget-key]");
}

export function LandingWidgetSortableList({
  children,
  onReorder,
}: {
  children: ReactNode;
  onReorder: ReorderLandingWidgetsAction;
}) {
  const router = useRouter();
  const listRef = useRef<HTMLElement>(null);
  const initialOrderRef = useRef("");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  function widgetKeys() {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-landing-widget-key]");
    return Array.from(items ?? [], (item) => item.dataset.landingWidgetKey as LandingWidgetKey);
  }

  function syncOrder() {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-landing-widget-key]");
    items?.forEach((item, index) => {
      const input = item.querySelector<HTMLInputElement>("[data-widget-order-input]");
      const label = item.querySelector<HTMLElement>("[data-widget-order-label]");

      if (input) input.value = String(index + 1);
      if (label) label.textContent = String(index + 1);
    });
  }

  function onDragStart(event: DragEvent<HTMLElement>) {
    const item = closestWidgetItem(event.target);
    if (!item) return;

    initialOrderRef.current = widgetKeys().join("|");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.dataset.landingWidgetKey ?? "");
    item.dataset.dragging = "true";
    item.classList.add("opacity-60");
  }

  function onDragEnd() {
    const dragging = listRef.current?.querySelector<HTMLElement>('[data-dragging="true"]');
    dragging?.classList.remove("opacity-60");
    dragging?.removeAttribute("data-dragging");
    syncOrder();

    const nextKeys = widgetKeys();
    if (nextKeys.join("|") === initialOrderRef.current) return;

    setStatus("idle");
    startTransition(async () => {
      try {
        await onReorder(nextKeys);
        setStatus("saved");
        router.refresh();
      } catch {
        setStatus("error");
      }
    });
  }

  function onDragOver(event: DragEvent<HTMLElement>) {
    const list = listRef.current;
    const dragging = list?.querySelector<HTMLElement>('[data-dragging="true"]');
    const overItem = closestWidgetItem(event.target);

    if (!list || !dragging || !overItem || dragging === overItem) return;

    event.preventDefault();
    const rect = overItem.getBoundingClientRect();
    const insertAfter = event.clientY > rect.top + rect.height / 2;
    list.insertBefore(dragging, insertAfter ? overItem.nextSibling : overItem);
    syncOrder();
  }

  return (
    <div className="grid gap-3">
      <section
        className={clsx("grid gap-5", isPending && "pointer-events-none opacity-80")}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDragStart={onDragStart}
        ref={listRef}
      >
        {children}
      </section>
      {isPending || status !== "idle" ? (
        <p
          className={clsx(
            "text-right text-xs font-bold",
            status === "error" ? "text-[var(--danger-ink)]" : "subtle",
          )}
        >
          {isPending
            ? "Menyimpan urutan..."
            : status === "error"
              ? "Urutan gagal disimpan."
              : "Urutan tersimpan."}
        </p>
      ) : null}
    </div>
  );
}

export function LandingWidgetDragHandle({ label }: { label: string }) {
  return (
    <div className="group relative">
      <button
        aria-label={`Ubah urutan ${label}`}
        className="grid h-10 w-10 cursor-grab place-items-center rounded-lg border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)] active:cursor-grabbing"
        draggable
        type="button"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="pointer-events-none absolute top-full left-0 z-20 mt-2 rounded-lg bg-[var(--foreground)] px-2 py-1 text-xs font-bold whitespace-nowrap text-[var(--background)] opacity-0 shadow-lg transition group-focus-within:opacity-100 group-hover:opacity-100">
        Geser urutan
      </span>
    </div>
  );
}

export function LandingWidgetVisibilityToggle({
  defaultEnabled,
  onToggle,
  widgetKey,
}: {
  defaultEnabled: boolean;
  onToggle: ToggleLandingWidgetAction;
  widgetKey: LandingWidgetKey;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [isPending, startTransition] = useTransition();
  const label = enabled ? "Sembunyikan" : "Tampilkan";

  function toggle() {
    const nextEnabled = !enabled;
    setEnabled(nextEnabled);

    startTransition(async () => {
      try {
        await onToggle(widgetKey, nextEnabled);
        router.refresh();
      } catch {
        setEnabled(!nextEnabled);
      }
    });
  }

  return (
    <div className="group relative">
      <button
        aria-label={label}
        className={clsx(
          "grid h-10 w-10 place-items-center rounded-lg border transition",
          enabled
            ? "border-[color-mix(in_srgb,var(--accent)_35%,var(--line))] bg-[color-mix(in_srgb,var(--accent)_12%,var(--card))] text-[var(--accent)]"
            : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]",
          isPending && "opacity-70",
        )}
        disabled={isPending}
        onClick={toggle}
        title={isPending ? "Menyimpan..." : label}
        type="button"
      >
        {enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
      <span className="pointer-events-none absolute top-full right-0 z-20 mt-2 rounded-lg bg-[var(--foreground)] px-2 py-1 text-xs font-bold whitespace-nowrap text-[var(--background)] opacity-0 shadow-lg transition group-focus-within:opacity-100 group-hover:opacity-100">
        {isPending ? "Menyimpan..." : label}
      </span>
    </div>
  );
}

export function LandingWidgetTemplatePicker({
  activeTemplateKey,
  children,
  onSelect,
  templates,
  widgetKey,
}: {
  activeTemplateKey: LandingWidgetTemplateKey;
  children: ReactNode;
  onSelect: UpdateLandingWidgetTemplateAction;
  templates: LandingWidgetTemplateConfig[];
  widgetKey: LandingWidgetKey;
}) {
  const router = useRouter();
  const previewNodes = Array.isArray(children) ? children : [children];
  const [open, setOpen] = useState(false);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState(activeTemplateKey);
  const [isPending, startTransition] = useTransition();
  const activeTemplate =
    templates.find((template) => template.key === selectedTemplateKey) ?? templates[0];

  if (templates.length <= 1 || !activeTemplate) return null;

  function selectTemplate(templateKey: LandingWidgetTemplateKey) {
    setSelectedTemplateKey(templateKey);

    startTransition(async () => {
      try {
        await onSelect(widgetKey, templateKey);
        setOpen(false);
        router.refresh();
      } catch {
        setSelectedTemplateKey(activeTemplateKey);
      }
    });
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        prefix={<LayoutTemplate className="h-4 w-4" />}
        size="sm"
        type="button"
        variant="secondary"
      >
        {activeTemplate.label}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92svh] w-full max-w-6xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-2xl">
            <div className="border-line flex items-start justify-between gap-4 border-b p-5">
              <div>
                <h2 className="text-xl font-black">{t("admin.landing.chooseTemplate")}</h2>
                <p className="subtle mt-1 text-sm">{t("admin.landing.widgetViewHelp")}</p>
              </div>
              <Button
                aria-label="Tutup"
                onClick={() => setOpen(false)}
                prefix={<X className="h-4 w-4" />}
                size="icon"
                type="button"
                variant="ghost"
              />
            </div>

            <div className="grid max-h-[calc(92svh-5.5rem)] gap-4 overflow-y-auto p-5 md:grid-cols-2 xl:grid-cols-3">
              {templates.map((template, index) => {
                const selected = template.key === selectedTemplateKey;

                return (
                  <button
                    className={clsx(
                      "grid content-start gap-3 rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_8%,var(--card))]"
                        : "border-[var(--line)] bg-[var(--card)] hover:border-[color-mix(in_srgb,var(--accent)_40%,var(--line))]",
                    )}
                    disabled={isPending}
                    key={template.key}
                    onClick={() => selectTemplate(template.key)}
                    type="button"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-black">{template.label}</p>
                        <p className="subtle mt-1 text-sm">{template.description}</p>
                      </div>
                      <span
                        className={clsx(
                          "rounded-full px-3 py-1 text-xs font-black",
                          selected
                            ? "bg-[var(--accent)] text-[var(--primary-foreground)]"
                            : "bg-[var(--surface)] text-[var(--muted)]",
                        )}
                      >
                        {selected ? "Terpasang" : "Pilih"}
                      </span>
                    </div>
                    <LandingWidgetTemplatePreview>
                      {previewNodes[index]}
                    </LandingWidgetTemplatePreview>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function LandingWidgetTemplatePreview({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.42);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    function syncScale() {
      const width = frame?.clientWidth ?? 0;
      if (!width) return;
      setScale(Math.min(width / TEMPLATE_PREVIEW_CANVAS_WIDTH, 0.56));
    }

    syncScale();
    const observer = new ResizeObserver(syncScale);
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="pointer-events-none h-72 overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--background)] [&_a]:pointer-events-none [&_button]:pointer-events-none"
      ref={frameRef}
    >
      <div
        className="origin-top-left"
        style={{
          transform: `scale(${scale})`,
          width: TEMPLATE_PREVIEW_CANVAS_WIDTH,
        }}
      >
        {children}
      </div>
    </div>
  );
}

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { ComponentType } from "react";
import {
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  CircleHelp,
  DoorOpen,
  Eye,
  Images,
  LayoutGrid,
  LayoutTemplate,
  MessageSquareQuote,
  Music4,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import clsx from "clsx";
import type { GuideModule } from "./guide-content";

const GUIDE_ICONS = {
  calendar: CalendarDays,
  chart: ChartNoAxesColumn,
  help: CircleHelp,
  door: DoorOpen,
  eye: Eye,
  images: Images,
  grid: LayoutGrid,
  template: LayoutTemplate,
  feedback: MessageSquareQuote,
  music: Music4,
  receipt: ReceiptText,
  settings: Settings,
  shield: ShieldCheck,
  menu: UtensilsCrossed,
} satisfies Record<GuideModule["iconKey"], ComponentType<{ className?: string }>>;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderMermaidDiagram(code: string): string {
  const lines = code
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const nodes = new Map<string, string>();
  const edges: Array<{ from: string; label?: string; to: string }> = [];

  for (const line of lines) {
    const nodeMatch = line.match(/^([A-Za-z0-9_]+)\[([^\]]+)\]$/);
    if (nodeMatch) {
      nodes.set(nodeMatch[1], nodeMatch[2]);
      continue;
    }

    const edgeMatch = line.match(/^([A-Za-z0-9_]+)\s+(-->|-\.\s*(.*?)\s*\.->)\s+([A-Za-z0-9_]+)$/);
    if (edgeMatch) {
      edges.push({ from: edgeMatch[1], label: edgeMatch[3], to: edgeMatch[4] });
    }
  }

  if (!nodes.size || !edges.length) {
    return `<pre class="my-4 overflow-x-auto rounded-lg bg-[var(--surface)] p-4 text-sm leading-relaxed font-mono"><code>${escapeHtml(code.trim())}</code></pre>`;
  }

  const nodeCards = Array.from(nodes.entries())
    .map(
      ([id, label]) =>
        `<div class="border-line rounded-lg border bg-[var(--card)] p-3 shadow-sm"><p class="text-xs font-black uppercase tracking-wider text-[var(--muted)]">${escapeHtml(id)}</p><p class="mt-1 text-sm font-black">${escapeHtml(label)}</p></div>`,
    )
    .join("");

  const edgeRows = edges
    .map(({ from, label, to }) => {
      const fromLabel = nodes.get(from) ?? from;
      const toLabel = nodes.get(to) ?? to;
      return `<div class="border-line flex flex-wrap items-center gap-2 rounded-lg border bg-[var(--surface)] px-3 py-2 text-sm font-bold"><span>${escapeHtml(fromLabel)}</span><span class="text-[var(--accent)]">→</span>${label ? `<span class="rounded-full bg-[var(--card)] px-2 py-0.5 text-xs text-[var(--muted)]">${escapeHtml(label)}</span><span class="text-[var(--accent)]">→</span>` : ""}<span>${escapeHtml(toLabel)}</span></div>`;
    })
    .join("");

  return `<div class="border-line my-5 rounded-xl border bg-[color-mix(in_srgb,var(--surface)_70%,var(--card))] p-4"><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><p class="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Diagram Alur</p><span class="rounded-full bg-[var(--card)] px-2 py-1 text-[10px] font-black text-[var(--muted)]">Mermaid</span></div><div class="grid gap-3 md:grid-cols-2">${nodeCards}</div><div class="mt-4 grid gap-2">${edgeRows}</div><details class="mt-4"><summary class="cursor-pointer text-xs font-black text-[var(--muted)]">Lihat source Mermaid</summary><pre class="mt-2 overflow-x-auto rounded-lg bg-[var(--card)] p-3 text-xs leading-relaxed font-mono"><code>${escapeHtml(code.trim())}</code></pre></details></div>`;
}

function parseMarkdown(md: string): string {
  let html = md;

  html = html.replace(/```([A-Za-z0-9_-]+)?\n([\s\S]*?)```/g, (_, language, code) => {
    if (language === "mermaid") return renderMermaidDiagram(code as string);
    return `<pre class="my-4 overflow-x-auto rounded-lg bg-[var(--surface)] p-4 text-sm leading-relaxed font-mono"><code>${escapeHtml((code as string).trim())}</code></pre>`;
  });

  html = html.replace(/^\|(.+)\|\s*\n\|[-| :]+\|\s*\n((?:\|.+\|\s*\n?)*)/gm, (_, header, body) => {
    const headers = (header as string)
      .split("|")
      .map((h) => h.trim())
      .filter(Boolean);
    const rows = (body as string)
      .trim()
      .split("\n")
      .map((row) =>
        row
          .split("|")
          .map((c) => c.trim())
          .filter(Boolean),
      );

    let table = '<div class="my-4 overflow-x-auto"><table class="w-full text-sm">';
    table += "<thead><tr>";
    for (const h of headers) {
      table += `<th class="border-line border-b px-3 py-2 text-left text-xs font-bold uppercase tracking-wider">${h}</th>`;
    }
    table += "</tr></thead><tbody>";
    for (const row of rows) {
      table += '<tr class="hover:bg-[var(--surface)]">';
      for (const cell of row) {
        table += `<td class="border-line border-b px-3 py-2">${cell}</td>`;
      }
      table += "</tr>";
    }
    table += "</tbody></table></div>";
    return table;
  });

  html = html.replace(/^### (.+)$/gm, '<h3 class="mt-8 mb-3 text-base font-black">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="mt-10 mb-4 text-lg font-black">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="mb-1 text-2xl font-black">$1</h1>');
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="rounded bg-[var(--surface)] px-1.5 py-0.5 text-xs font-mono">$1</code>',
  );
  html = html.replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-sm leading-7">$1</li>');
  html = html.replace(
    /((?:<li class="ml-4 list-disc[^>]*>.*<\/li>\s*)+)/g,
    '<ul class="my-3">$1</ul>',
  );
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-sm leading-7">$1</li>');
  html = html.replace(
    /((?:<li class="ml-4 list-decimal[^>]*>.*<\/li>\s*)+)/g,
    '<ol class="my-3">$1</ol>',
  );
  html = html.replace(
    /^(?!<[hluotp\-/d])((?!<).+)$/gm,
    '<p class="text-sm leading-7 text-[var(--foreground)]">$1</p>',
  );
  html = html.replace(/^---$/gm, '<hr class="border-line my-8 border-t" />');

  return html;
}

export function GuideViewer({ modules }: { modules: GuideModule[] }) {
  const [activeSlug, setActiveSlug] = useState(modules[0].slug);
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeModule = modules.find((m) => m.slug === activeSlug) ?? modules[0];

  const filteredModules = modules.filter((m) =>
    m.label.toLowerCase().includes(search.toLowerCase()),
  );

  const selectModule = useCallback((mod: GuideModule) => {
    setActiveSlug(mod.slug);
    setDropdownOpen(false);
    setSearch("");
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const html = parseMarkdown(activeModule.content);
  const ActiveIcon = GUIDE_ICONS[activeModule.iconKey];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Module Switcher */}
      <div className="mb-6" ref={dropdownRef}>
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className={clsx(
              "border-line flex w-full items-center gap-3 rounded-xl border bg-[var(--card)] px-4 py-3 text-left transition hover:shadow-md",
              dropdownOpen && "ring-2 ring-[var(--accent)] ring-offset-1",
            )}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]">
              <ActiveIcon className="text-accent h-4.5 w-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-wider text-[var(--accent)] uppercase">
                Panduan Modul
              </p>
              <p className="text-sm font-black">{activeModule.label}</p>
            </div>
            <ChevronDown
              className={clsx(
                "h-4 w-4 text-[var(--muted)] transition-transform duration-200",
                dropdownOpen && "rotate-180",
              )}
            />
          </button>

          {dropdownOpen && (
            <div className="border-line absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border bg-[var(--card)] shadow-xl">
              {/* Search */}
              <div className="border-line flex items-center gap-2 border-b px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                <input
                  type="text"
                  placeholder="Cari modul..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
                  autoFocus
                />
              </div>

              {/* Module List */}
              <div className="max-h-72 overflow-y-auto py-1">
                {filteredModules.length === 0 && (
                  <p className="px-4 py-3 text-sm text-[var(--muted)]">Tidak ditemukan</p>
                )}
                {filteredModules.map((mod) => {
                  const Icon = GUIDE_ICONS[mod.iconKey];
                  const isActive = mod.slug === activeSlug;
                  return (
                    <button
                      key={mod.slug}
                      type="button"
                      onClick={() => selectModule(mod)}
                      className={clsx(
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left transition",
                        isActive
                          ? "bg-[color-mix(in_srgb,var(--accent)_8%,var(--card))] text-[var(--foreground)]"
                          : "text-[var(--muted)] hover:bg-[var(--surface)]",
                      )}
                    >
                      <Icon
                        className={clsx(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-[var(--accent)]" : "text-[var(--muted)]",
                        )}
                      />
                      <span className={clsx("text-sm", isActive ? "font-bold" : "font-medium")}>
                        {mod.label}
                      </span>
                      {isActive && (
                        <span className="ml-auto rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary-foreground)]">
                          Aktif
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Quick Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {modules.map((mod) => {
            const Icon = GUIDE_ICONS[mod.iconKey];
            return (
              <button
                key={mod.slug}
                type="button"
                onClick={() => selectModule(mod)}
                className={clsx(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                  mod.slug === activeSlug
                    ? "bg-[var(--accent)] text-[var(--primary-foreground)] shadow-sm"
                    : "bg-[var(--surface)] text-[var(--muted)] hover:bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] hover:text-[var(--foreground)]",
                )}
              >
                <Icon className="h-3 w-3" />
                {mod.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guide Content */}
      <div ref={contentRef} className="border-line rounded-xl border bg-[var(--card)] p-6 sm:p-8">
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

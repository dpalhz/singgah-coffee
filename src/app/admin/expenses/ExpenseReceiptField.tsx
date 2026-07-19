"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { FileText, ImageIcon, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ExpenseReceiptField({ currentUrl }: { currentUrl?: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeCurrent, setRemoveCurrent] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const revokePreview = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const selectFile = (nextFile?: File) => {
    if (!nextFile) return;
    if (!ACCEPTED_TYPES.includes(nextFile.type)) {
      setError(t("admin.expenses.receipt.invalidType"));
      return;
    }
    setError("");
    const input = inputRef.current;
    if (input && input.files?.[0] !== nextFile) {
      const transfer = new DataTransfer();
      transfer.items.add(nextFile);
      input.files = transfer.files;
    }
    revokePreview();
    const objectUrl = URL.createObjectURL(nextFile);
    objectUrlRef.current = objectUrl;
    setFile(nextFile);
    setPreviewUrl(objectUrl);
    setRemoveCurrent(false);
  };

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = () => {
    revokePreview();
    resetInput();
    setFile(null);
    setPreviewUrl("");
    setRemoveCurrent(Boolean(currentUrl));
    setError("");
  };

  const restoreCurrent = () => {
    setRemoveCurrent(false);
    setError("");
    setFile(null);
    setPreviewUrl("");
    resetInput();
  };

  const visibleUrl = previewUrl || (!removeCurrent ? currentUrl || "" : "");
  const isPdf =
    file?.type === "application/pdf" || (!file && visibleUrl.toLowerCase().endsWith(".pdf"));
  const hasVisibleFile = Boolean(visibleUrl);

  return (
    <div className="grid gap-4">
      {removeCurrent ? <input name="removeReceipt" type="hidden" value="on" /> : null}
      <input
        accept={ACCEPTED_TYPES.join(",")}
        className="sr-only"
        name="receipt"
        onChange={(event) => selectFile(event.target.files?.[0])}
        ref={inputRef}
        type="file"
      />

      {hasVisibleFile ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="relative grid min-h-56 place-items-center overflow-hidden bg-[color-mix(in_srgb,var(--surface)_72%,var(--card))]">
            {isPdf ? (
              <div className="grid justify-items-center gap-3 p-8 text-center">
                <span className="grid h-20 w-20 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
                  <FileText className="h-10 w-10" />
                </span>
                <p className="font-black">{t("admin.expenses.receipt.pdfPreview")}</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={t("admin.expenses.receipt.title")}
                className="h-64 w-full object-contain"
                src={visibleUrl}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--card)] text-[var(--accent)]">
                {isPdf ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black">
                  {file?.name || t("admin.expenses.receipt.currentFile")}
                </p>
                <p className="subtle mt-0.5 text-xs">
                  {file
                    ? `${t("admin.expenses.receipt.newFile")} · ${formatFileSize(file.size)}`
                    : t("admin.expenses.receipt.current")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => inputRef.current?.click()}
                prefix={<RefreshCw className="h-4 w-4" />}
                size="sm"
                variant="secondary"
              >
                {t("admin.expenses.receipt.replace")}
              </Button>
              <Button
                onClick={removeFile}
                prefix={<Trash2 className="h-4 w-4" />}
                size="sm"
                variant="ghost"
              >
                {t("admin.expenses.receipt.removeFile")}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          className={clsx(
            "group grid min-h-56 w-full place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition",
            dragging
              ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))]"
              : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_6%,var(--card))]",
          )}
          onClick={() => inputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            selectFile(event.dataTransfer.files[0]);
          }}
          type="button"
        >
          <span className="grid justify-items-center gap-3">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--card)] text-[var(--accent)] shadow-sm transition group-hover:-translate-y-0.5">
              <UploadCloud className="h-8 w-8" />
            </span>
            <span className="text-base font-black">
              {dragging
                ? t("admin.expenses.receipt.dropActive")
                : t("admin.expenses.receipt.dropTitle")}
            </span>
            <span className="subtle text-sm">{t("admin.expenses.receipt.dropHint")}</span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-black">
              {t("admin.expenses.receipt.choose")}
            </span>
          </span>
        </button>
      )}

      {removeCurrent && currentUrl ? (
        <Button
          className="justify-self-start"
          onClick={restoreCurrent}
          prefix={<RefreshCw className="h-4 w-4" />}
          size="sm"
          variant="ghost"
        >
          {t("admin.expenses.receipt.restore")}
        </Button>
      ) : null}

      <p className="subtle text-xs">{t("admin.expenses.receipt.help")}</p>
      {error ? <p className="text-xs font-bold text-[var(--danger-ink)]">{error}</p> : null}
    </div>
  );
}

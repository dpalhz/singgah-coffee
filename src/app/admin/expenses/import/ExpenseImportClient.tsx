"use client";

import { useMemo, useRef, useState } from "react";
import clsx from "clsx";
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  LoaderCircle,
  RefreshCw,
  Trash2,
  Upload,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { EXPENSE_PAYMENT_METHODS, expensePaymentLabel } from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { importExpenses } from "../actions";

type Category = { slug: string; name: string };
type ImportRow = {
  id: string;
  expenseDate: string;
  title: string;
  categorySlug: string;
  amount: string;
  paymentMethod: string;
  vendorName: string;
  notes: string;
};

const COLUMNS = [
  "expense_date",
  "title",
  "category_slug",
  "amount",
  "payment_method",
  "vendor_name",
  "notes",
] as const;

function cellValue(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (value && typeof value === "object" && "result" in value) {
    return String((value as { result?: unknown }).result ?? "");
  }
  return String(value ?? "").trim();
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ExpenseImportClient({ categories }: { categories: Category[] }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const categorySlugs = useMemo(
    () => new Set(categories.map((category) => category.slug)),
    [categories],
  );
  const rowValid = (row: ImportRow) =>
    /^\d{4}-\d{2}-\d{2}$/.test(row.expenseDate) &&
    Boolean(row.title.trim()) &&
    categorySlugs.has(row.categorySlug) &&
    Number(row.amount) > 0 &&
    EXPENSE_PAYMENT_METHODS.includes(row.paymentMethod as (typeof EXPENSE_PAYMENT_METHODS)[number]);
  const allValid = rows.length > 0 && rows.every(rowValid);

  const updateRow = (id: string, field: keyof ImportRow, value: string) => {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const parseFile = async (file?: File) => {
    if (!file) return;
    setSelectedFile(file);
    setRows([]);
    setError("");
    setParsing(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet =
        workbook.getWorksheet(t("admin.expenses.import.sheetExpenses")) || workbook.worksheets[0];
      if (!worksheet) throw new Error(t("admin.expenses.import.noRows"));
      const headerMap = new Map<string, number>();
      worksheet.getRow(1).eachCell((cell, column) => headerMap.set(cellValue(cell.value), column));
      if (COLUMNS.some((column) => !headerMap.has(column)))
        throw new Error(t("admin.expenses.import.invalidFile"));
      const parsed: ImportRow[] = [];
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1 || parsed.length >= 500) return;
        const get = (column: (typeof COLUMNS)[number]) =>
          cellValue(row.getCell(headerMap.get(column)!).value);
        const item: ImportRow = {
          id: `${rowNumber}-${crypto.randomUUID()}`,
          expenseDate: get("expense_date"),
          title: get("title"),
          categorySlug: get("category_slug"),
          amount: get("amount").replaceAll(",", ""),
          paymentMethod: get("payment_method").toUpperCase(),
          vendorName: get("vendor_name"),
          notes: get("notes"),
        };
        if (
          item.expenseDate ||
          item.title ||
          item.categorySlug ||
          item.amount ||
          item.paymentMethod ||
          item.vendorName ||
          item.notes
        ) {
          parsed.push(item);
        }
      });
      if (!parsed.length) throw new Error(t("admin.expenses.import.noRows"));
      setRows(parsed);
    } catch (caught) {
      setRows([]);
      setError(caught instanceof Error ? caught.message : t("admin.expenses.import.invalidFile"));
    } finally {
      setParsing(false);
    }
  };

  const clearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSelectedFile(null);
    setRows([]);
    setError("");
    setParsing(false);
  };

  const validCount = rows.filter(rowValid).length;
  const invalidCount = rows.length - validCount;

  const payload = rows.map((row) => ({
    expenseDate: row.expenseDate,
    title: row.title,
    categorySlug: row.categorySlug,
    amount: Number(row.amount),
    paymentMethod: row.paymentMethod,
    vendorName: row.vendorName,
    notes: row.notes,
  }));

  return (
    <div className="grid gap-6">
      <div className="card grid gap-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-black">{t("admin.expenses.import.uploadTitle")}</h2>
            <p className="subtle mt-1 text-sm">{t("admin.expenses.import.uploadHelp")}</p>
          </div>
          <Button
            href="/admin/expenses/import/template"
            prefix={<FileSpreadsheet className="h-4 w-4" />}
          >
            {t("admin.expenses.import.downloadTemplate")}
          </Button>
        </div>
        <input
          accept=".xlsx"
          className="sr-only"
          onChange={(event) => void parseFile(event.target.files?.[0])}
          ref={fileInputRef}
          type="file"
        />

        {selectedFile ? (
          <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex min-h-48 flex-col items-center justify-center gap-4 p-8 text-center">
              <span
                className={clsx(
                  "grid h-20 w-20 place-items-center rounded-2xl",
                  error
                    ? "bg-[color-mix(in_srgb,var(--danger)_12%,var(--card))] text-[var(--danger-ink)]"
                    : "bg-[color-mix(in_srgb,var(--success)_12%,var(--card))] text-[var(--success-ink)]",
                )}
              >
                {parsing ? (
                  <LoaderCircle className="h-10 w-10 animate-spin" />
                ) : error ? (
                  <AlertCircle className="h-10 w-10" />
                ) : (
                  <FileSpreadsheet className="h-10 w-10" />
                )}
              </span>
              <div className="min-w-0">
                <p className="max-w-xl truncate text-lg font-black">{selectedFile.name}</p>
                <p className="subtle mt-1 text-sm">
                  {parsing
                    ? t("admin.expenses.import.reading")
                    : error
                      ? error
                      : `${t("admin.expenses.import.fileReady")} · ${formatFileSize(selectedFile.size)}`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2 border-t border-[var(--line)] p-4">
              <Button
                onClick={() => fileInputRef.current?.click()}
                prefix={<RefreshCw className="h-4 w-4" />}
                size="sm"
                variant="secondary"
              >
                {t("admin.expenses.import.replaceFile")}
              </Button>
              <Button
                onClick={clearFile}
                prefix={<Trash2 className="h-4 w-4" />}
                size="sm"
                variant="ghost"
              >
                {t("admin.expenses.import.removeFile")}
              </Button>
            </div>
          </div>
        ) : (
          <button
            className={clsx(
              "group grid min-h-64 w-full place-items-center rounded-2xl border-2 border-dashed p-8 text-center transition",
              dragging
                ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--card))]"
                : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_6%,var(--card))]",
            )}
            onClick={() => fileInputRef.current?.click()}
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
              void parseFile(event.dataTransfer.files[0]);
            }}
            type="button"
          >
            <span className="grid justify-items-center gap-3">
              <span className="grid h-20 w-20 place-items-center rounded-2xl bg-[var(--card)] text-[var(--accent)] shadow-sm transition group-hover:-translate-y-0.5">
                <UploadCloud className="h-10 w-10" />
              </span>
              <span className="text-lg font-black">
                {dragging
                  ? t("admin.expenses.import.dropActive")
                  : t("admin.expenses.import.dropTitle")}
              </span>
              <span className="subtle text-sm">{t("admin.expenses.import.dropHint")}</span>
              <span className="rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-black">
                {t("admin.expenses.import.chooseFile")}
              </span>
            </span>
          </button>
        )}
      </div>

      {rows.length ? (
        <form action={importExpenses} className="grid gap-4">
          <input name="rows" type="hidden" value={JSON.stringify(payload)} />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">{t("admin.expenses.import.previewTitle")}</h2>
              <p className="subtle mt-1 text-sm">{t("admin.expenses.import.previewHelp")}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <ImportSummary
              icon={<FileSpreadsheet className="h-5 w-5" />}
              label={t("admin.expenses.import.totalRows")}
              value={rows.length}
            />
            <ImportSummary
              icon={<CheckCircle2 className="h-5 w-5" />}
              label={t("admin.expenses.import.validRows")}
              tone="success"
              value={validCount}
            />
            <ImportSummary
              icon={<AlertCircle className="h-5 w-5" />}
              label={t("admin.expenses.import.invalidRows")}
              tone={invalidCount ? "danger" : "success"}
              value={invalidCount}
            />
          </div>
          <Table tableClassName="min-w-[1180px]">
            <THead>
              <Tr>
                <Th>{t("admin.expenses.field.date")}</Th>
                <Th>{t("admin.expenses.field.title")}</Th>
                <Th>{t("admin.expenses.field.category")}</Th>
                <Th>{t("admin.expenses.field.amount")}</Th>
                <Th>{t("admin.expenses.field.paymentMethod")}</Th>
                <Th>{t("admin.expenses.field.vendor")}</Th>
                <Th>{t("admin.expenses.field.notes")}</Th>
                <Th>{t("admin.expenses.field.status")}</Th>
                <Th />
              </Tr>
            </THead>
            <TBody>
              {rows.map((row) => {
                const valid = rowValid(row);
                return (
                  <Tr key={row.id}>
                    <Td>
                      <Input
                        className="min-w-36"
                        onChange={(event) => updateRow(row.id, "expenseDate", event.target.value)}
                        type="date"
                        value={row.expenseDate}
                      />
                    </Td>
                    <Td>
                      <Input
                        className="min-w-48"
                        onChange={(event) => updateRow(row.id, "title", event.target.value)}
                        value={row.title}
                      />
                    </Td>
                    <Td>
                      <Select
                        className="min-w-44"
                        onChange={(event) => updateRow(row.id, "categorySlug", event.target.value)}
                        value={row.categorySlug}
                      >
                        <option value="">{t("admin.expenses.form.selectCategory")}</option>
                        {categories.map((category) => (
                          <option key={category.slug} value={category.slug}>
                            {category.name}
                          </option>
                        ))}
                      </Select>
                    </Td>
                    <Td>
                      <Input
                        className="min-w-32"
                        min="1"
                        onChange={(event) => updateRow(row.id, "amount", event.target.value)}
                        type="number"
                        value={row.amount}
                      />
                    </Td>
                    <Td>
                      <Select
                        className="min-w-40"
                        onChange={(event) => updateRow(row.id, "paymentMethod", event.target.value)}
                        value={row.paymentMethod}
                      >
                        {EXPENSE_PAYMENT_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {expensePaymentLabel(method)}
                          </option>
                        ))}
                      </Select>
                    </Td>
                    <Td>
                      <Input
                        className="min-w-40"
                        onChange={(event) => updateRow(row.id, "vendorName", event.target.value)}
                        value={row.vendorName}
                      />
                    </Td>
                    <Td>
                      <Input
                        className="min-w-48"
                        onChange={(event) => updateRow(row.id, "notes", event.target.value)}
                        value={row.notes}
                      />
                    </Td>
                    <Td>
                      <span
                        className={
                          valid
                            ? "font-black text-[var(--success-ink)]"
                            : "font-black text-[var(--danger-ink)]"
                        }
                      >
                        {valid
                          ? t("admin.expenses.import.valid")
                          : t("admin.expenses.import.invalid")}
                      </span>
                    </Td>
                    <Td>
                      <Button
                        aria-label={t("admin.expenses.import.removeRow")}
                        onClick={() =>
                          setRows((current) => current.filter((item) => item.id !== row.id))
                        }
                        prefix={<Trash2 className="h-4 w-4" />}
                        size="icon"
                        variant="ghost"
                      />
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
          <div className="flex justify-end">
            <Button
              disabled={!allValid}
              prefix={<Upload className="h-4 w-4" />}
              type="submit"
              variant="primary"
            >
              {t("admin.expenses.import.save")}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

function ImportSummary({
  icon,
  label,
  tone = "neutral",
  value,
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "neutral" | "success" | "danger";
  value: number;
}) {
  return (
    <div className="card flex items-center justify-between gap-4 p-4">
      <div>
        <p className="subtle text-xs font-black tracking-[0.12em] uppercase">{label}</p>
        <p className="mt-1 text-2xl font-black">{value}</p>
      </div>
      <span
        className={clsx(
          "grid h-11 w-11 place-items-center rounded-xl",
          tone === "success" &&
            "bg-[color-mix(in_srgb,var(--success)_12%,var(--card))] text-[var(--success-ink)]",
          tone === "danger" &&
            "bg-[color-mix(in_srgb,var(--danger)_12%,var(--card))] text-[var(--danger-ink)]",
          tone === "neutral" && "bg-[var(--surface)] text-[var(--accent)]",
        )}
      >
        {icon}
      </span>
    </div>
  );
}

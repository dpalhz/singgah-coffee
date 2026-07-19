import PDFDocument from "pdfkit";
import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { db } from "@/lib/db";
import { getExpenseAnalytics } from "@/lib/expense-analytics";
import { formatExpenseDate, formatRupiah, resolveExpenseRange } from "@/lib/expenses";
import { t } from "@/lib/i18n";
import { authorizeAdminAccess, getCurrentAdminUser } from "@/lib/rbac";

export const runtime = "nodejs";

function generatePdf(input: {
  siteName: string;
  adminName: string;
  range: ReturnType<typeof resolveExpenseRange>;
  analytics: Awaited<ReturnType<typeof getExpenseAnalytics>>;
}) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      bufferPages: true,
      info: { Title: t("admin.expenses.pdf.title") },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    const { analytics, range } = input;
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#8B5E3C").text(input.siteName.toUpperCase());
    doc.fontSize(24).fillColor("#1F2937").text(t("admin.expenses.pdf.title"));
    doc.moveDown(0.25).font("Helvetica").fontSize(10).fillColor("#6B7280").text(range.label);
    const generatedAt = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date());
    doc.text(`${t("admin.expenses.pdf.generatedAt")}: ${generatedAt}`);
    doc.text(`${t("admin.expenses.pdf.generatedBy")}: ${input.adminName}`);
    doc.moveDown(1);

    const cardWidth = 116;
    const cardY = doc.y;
    const metrics = [
      [t("admin.expenses.metric.total"), formatRupiah(analytics.total)],
      [t("admin.expenses.metric.count"), String(analytics.count)],
      [t("admin.expenses.metric.average"), formatRupiah(analytics.averagePerDay)],
      [
        t("admin.expenses.pdf.previousComparison"),
        `${analytics.changePercent >= 0 ? "+" : ""}${analytics.changePercent.toFixed(1)}%`,
      ],
    ];
    metrics.forEach(([label, metricValue], index) => {
      const x = 48 + index * (cardWidth + 8);
      doc.roundedRect(x, cardY, cardWidth, 62, 6).fillAndStroke("#F8FAFC", "#E5E7EB");
      doc
        .font("Helvetica")
        .fontSize(7)
        .fillColor("#6B7280")
        .text(label, x + 8, cardY + 10, { width: cardWidth - 16 });
      doc
        .font("Helvetica-Bold")
        .fontSize(index === 0 || index === 2 ? 11 : 16)
        .fillColor("#111827")
        .text(metricValue, x + 8, cardY + 31, { width: cardWidth - 16 });
    });
    doc.y = cardY + 82;

    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor("#111827")
      .text(t("admin.expenses.dashboard.trendTitle"));
    doc.moveDown(0.5);
    if (analytics.trend.length) {
      const max = Math.max(...analytics.trend.map((item) => item.amount), 1);
      const chartX = 48;
      const chartY = doc.y;
      const chartHeight = 110;
      const gap = 4;
      const barWidth = Math.max(
        5,
        Math.min(28, (499 - gap * analytics.trend.length) / analytics.trend.length),
      );
      analytics.trend.forEach((item, index) => {
        const height = Math.max(2, (item.amount / max) * 80);
        const x = chartX + index * (barWidth + gap);
        doc.rect(x, chartY + chartHeight - height - 18, barWidth, height).fill("#8B5E3C");
        if (analytics.trend.length <= 16)
          doc
            .font("Helvetica")
            .fontSize(6)
            .fillColor("#6B7280")
            .text(item.label, x - 3, chartY + chartHeight - 13, {
              width: barWidth + 6,
              align: "center",
            });
      });
      doc.y = chartY + chartHeight + 8;
    } else {
      doc.font("Helvetica").fontSize(10).fillColor("#6B7280").text(t("admin.expenses.chart.empty"));
      doc.moveDown(1);
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor("#111827")
      .text(t("admin.expenses.pdf.categoryBreakdown"));
    doc.moveDown(0.5);
    if (analytics.categories.length) {
      analytics.categories.slice(0, 10).forEach((category) => {
        const y = doc.y;
        doc.circle(52, y + 5, 3).fill(category.color || "#8B5E3C");
        doc
          .font("Helvetica-Bold")
          .fontSize(9)
          .fillColor("#111827")
          .text(category.name, 62, y, { width: 215 });
        doc
          .font("Helvetica")
          .fillColor("#374151")
          .text(`${formatRupiah(category.total)} (${category.percentage.toFixed(1)}%)`, 285, y, {
            width: 210,
            align: "right",
          });
        doc.moveDown(0.55);
      });
    } else {
      doc.font("Helvetica").fontSize(10).fillColor("#6B7280").text(t("admin.expenses.chart.empty"));
    }

    if (doc.y > 600) doc.addPage();
    else doc.moveDown(1);
    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor("#111827")
      .text(t("admin.expenses.pdf.highValue"));
    doc.moveDown(0.5);
    const tableX = 48;
    const widths = [70, 180, 110, 139];
    const headers = [
      t("admin.expenses.field.date"),
      t("admin.expenses.field.expense"),
      t("admin.expenses.field.category"),
      t("admin.expenses.field.amount"),
    ];
    let y = doc.y;
    headers.forEach((header, index) =>
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#374151")
        .text(header, tableX + widths.slice(0, index).reduce((sum, width) => sum + width, 0), y, {
          width: widths[index] - 6,
        }),
    );
    y += 18;
    analytics.highValue.forEach((expense) => {
      if (y > 730) {
        doc.addPage();
        y = 55;
      }
      const cells = [
        formatExpenseDate(expense.expenseDate),
        expense.title,
        expense.category.name,
        formatRupiah(Number(expense.amount)),
      ];
      cells.forEach((cell, index) =>
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#111827")
          .text(cell, tableX + widths.slice(0, index).reduce((sum, width) => sum + width, 0), y, {
            width: widths[index] - 6,
            align: index === 3 ? "right" : "left",
          }),
      );
      y += 24;
      doc
        .moveTo(tableX, y - 5)
        .lineTo(547, y - 5)
        .strokeColor("#E5E7EB")
        .stroke();
    });

    const pages = doc.bufferedPageRange();
    for (let page = pages.start; page < pages.start + pages.count; page += 1) {
      doc.switchToPage(page);
      doc
        .font("Helvetica")
        .fontSize(7)
        .fillColor("#6B7280")
        .text(t("admin.expenses.pdf.disclaimer"), 48, 790, { width: 420 });
      doc.text(`${page + 1}/${pages.count}`, 490, 790, { width: 57, align: "right" });
    }
    doc.end();
  });
}

export async function GET(request: Request) {
  const denied = await authorizeAdminAccess(ADMIN_ACCESS_KEYS.expense.pdfGenerate);
  if (denied) return denied;
  const url = new URL(request.url);
  let range;
  try {
    range = resolveExpenseRange({
      period: url.searchParams.get("period"),
      from: url.searchParams.get("from"),
      to: url.searchParams.get("to"),
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : t("admin.expenses.validation.customRangeInvalid"),
      },
      { status: 400 },
    );
  }
  const [analytics, siteSetting, admin] = await Promise.all([
    getExpenseAnalytics(range),
    db.siteSetting.findFirst({ select: { siteName: true } }),
    getCurrentAdminUser(),
  ]);
  const buffer = await generatePdf({
    siteName: siteSetting?.siteName || t("admin.expenses.pdf.siteFallback"),
    adminName: admin.name,
    range,
    analytics,
  });
  const filename = `${t("admin.expenses.pdf.fileBase")}-${range.fromKey}-to-${range.toKey}.pdf`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "application/pdf",
      "Cache-Control": "private, no-store",
    },
  });
}

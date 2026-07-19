import { BarChart3, ChartPie, FolderCog, List, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { t, type TranslationKey } from "@/lib/i18n";

export function ExpenseNav({
  active,
}: {
  active: "dashboard" | "breakdown" | "records" | "categories" | "import";
}) {
  const items = [
    {
      key: "dashboard",
      labelKey: "admin.expenses.nav.dashboard",
      href: "/admin/expenses",
      icon: BarChart3,
    },
    {
      key: "breakdown",
      labelKey: "admin.expenses.nav.breakdown",
      href: "/admin/expenses/breakdown",
      icon: ChartPie,
    },
    {
      key: "records",
      labelKey: "admin.expenses.nav.records",
      href: "/admin/expenses/records",
      icon: List,
    },
    {
      key: "categories",
      labelKey: "admin.expenses.nav.categories",
      href: "/admin/expenses/categories",
      icon: FolderCog,
    },
    {
      key: "import",
      labelKey: "admin.expenses.nav.import",
      href: "/admin/expenses/import",
      icon: Upload,
    },
  ] as const;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ key, labelKey, href, icon: Icon }) => (
        <Button
          href={href}
          key={key}
          prefix={<Icon className="h-4 w-4" />}
          size="sm"
          variant={active === key ? "primary" : "secondary"}
        >
          {t(labelKey as TranslationKey)}
        </Button>
      ))}
    </div>
  );
}

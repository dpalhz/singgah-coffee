import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatText, t } from "@/lib/i18n";

type PaginationProps = {
  currentPage: number;
  getHref: (page: number) => string;
  pageSize: number;
  totalItems: number;
};

export function Pagination({ currentPage, getHref, pageSize, totalItems }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(currentPage, 1), totalPages);
  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) => Math.abs(page - safePage) <= 2 || page === 1 || page === totalPages,
  );
  const from = (safePage - 1) * pageSize + (totalItems ? 1 : 0);
  const to = Math.min(totalItems, (safePage - 1) * pageSize + pageSize);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="subtle text-sm">
        {formatText("admin.rbac.common.paginationSummary", {
          from: String(from),
          to: String(to),
          total: String(totalItems),
        })}
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          aria-label={t("admin.rbac.common.previousPage")}
          aria-disabled={safePage <= 1}
          className={safePage <= 1 ? "pointer-events-none" : ""}
          href={getHref(Math.max(1, safePage - 1))}
          prefix={<ChevronLeft className="h-4 w-4" />}
          size="icon"
          variant="secondary"
        />
        {visiblePages.map((page, index) => {
          const previous = visiblePages[index - 1];
          const showGap = previous && page - previous > 1;

          return (
            <div className="flex items-center gap-2" key={page}>
              {showGap ? <span className="subtle px-1 text-sm">...</span> : null}
              <Button
                href={getHref(page)}
                size="sm"
                variant={page === safePage ? "primary" : "secondary"}
              >
                {page}
              </Button>
            </div>
          );
        })}
        <Button
          aria-label={t("admin.rbac.common.nextPage")}
          aria-disabled={safePage >= totalPages}
          className={safePage >= totalPages ? "pointer-events-none" : ""}
          href={getHref(Math.min(totalPages, safePage + 1))}
          prefix={<ChevronRight className="h-4 w-4" />}
          size="icon"
          variant="secondary"
        />
      </div>
    </div>
  );
}

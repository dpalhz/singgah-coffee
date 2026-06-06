import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { EventStatus, type Prisma, PublicationStatus } from "@prisma/client";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  BULK_EVENT_DELETE_FORM_ID,
  BulkEventSelectionForm,
} from "@/components/admin/BulkEventSelectionForm";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { EventFilters } from "@/components/admin/EventFilters";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge, getStatusVariant } from "@/components/admin/StatusBadge";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/Table";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { ADMIN_PAGE_SIZE } from "@/lib/constants/admin-pages";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatText, statusLabel, t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import { deleteEvent, publishEvent, unpublishEvent } from "./actions";

function getValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getValues(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function buildPageHref(page: number, filters: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (!value || (Array.isArray(value) && !value.length)) return;
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, item));
      return;
    }
    params.set(key, value);
  });

  params.set("page", String(page));
  return `/admin/events?${params.toString()}`;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.event.list);
  if (denied) return denied;
  const params = await searchParams;
  const q = getValue(params.q)?.trim() || "";
  const dateFrom = getValue(params.dateFrom) || "";
  const dateTo = getValue(params.dateTo) || "";
  const status = getValues(params.status).filter(Boolean);
  const publicationStatus = getValues(params.publicationStatus).filter(Boolean);
  const currentPage = Math.max(Number(getValue(params.page) || "1") || 1, 1);

  const where: Prisma.EventWhereInput = {};

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
    ];
  }

  if (dateFrom || dateTo) {
    where.eventDate = {
      ...(dateFrom ? { gte: new Date(`${dateFrom}T00:00:00.000Z`) } : {}),
      ...(dateTo ? { lte: new Date(`${dateTo}T23:59:59.999Z`) } : {}),
    };
  }

  if (status.length) {
    where.status = { in: status as EventStatus[] };
  }
  if (publicationStatus.length) {
    where.publicationStatus = {
      in: publicationStatus as PublicationStatus[],
    };
  }

  const [totalItems, events] = await Promise.all([
    db.event.count({ where }),
    db.event.findMany({
      where,
      include: { images: { orderBy: { displayOrder: "asc" } } },
      orderBy: [{ publicationStatus: "asc" }, { eventDate: "desc" }],
      skip: (currentPage - 1) * ADMIN_PAGE_SIZE.events,
      take: ADMIN_PAGE_SIZE.events,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE.events));
  const safePage = Math.min(currentPage, totalPages);
  const filters = { q, dateFrom, dateTo, status, publicationStatus };
  const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (page) => Math.abs(page - safePage) <= 2 || page === 1 || page === totalPages,
  );

  return (
    <AdminShell title={t("admin.events.manage")}>
      <Stagger className="grid gap-6">
        <StaggerItem>
          <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-black">{t("admin.events.title")}</h2>
              <p className="subtle mt-2">{t("admin.events.summary")}</p>
            </div>
            <Button
              href="/admin/events/new"
              prefix={<Plus className="h-4 w-4" />}
              variant="primary"
            >
              {t("admin.events.new")}
            </Button>
          </div>
        </StaggerItem>
        <StaggerItem>
          <EventFilters
            dateFrom={dateFrom}
            dateTo={dateTo}
            key={JSON.stringify(filters)}
            publicationStatus={publicationStatus}
            q={q}
            status={status}
          />
        </StaggerItem>
        <StaggerItem>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="subtle text-sm">
              {formatText("admin.events.pageInfo", {
                total: String(totalItems),
                page: String(safePage),
                pages: String(totalPages),
              })}
            </p>
          </div>
          <BulkEventSelectionForm>
            <Table>
              <THead>
                <Tr className="hover:bg-transparent">
                  <Th className="w-12">
                    <input
                      aria-label={t("admin.events.selectAll")}
                      data-select-all="true"
                      type="checkbox"
                    />
                  </Th>
                  <Th>{t("table.event")}</Th>
                  <Th>{t("table.date")}</Th>
                  <Th>{t("table.status")}</Th>
                  <Th>{t("table.publishStatus")}</Th>
                  <Th className="w-12" />
                </Tr>
              </THead>
              <TBody>
                {events.length ? (
                  events.map((event) => (
                    <ClickableRow href={`/admin/events/${event.id}`} key={event.id}>
                      <Td className="w-12" label="Pilih">
                        <input
                          aria-label={formatText("admin.events.selectOne", { title: event.title })}
                          form={BULK_EVENT_DELETE_FORM_ID}
                          name="eventIds"
                          type="checkbox"
                          value={event.id}
                        />
                      </Td>
                      <Td label={t("table.event")}>
                        <b>{event.title}</b>
                        <p className="subtle">{event.slug}</p>
                      </Td>
                      <Td label={t("table.date")}>
                        {formatDate(event.eventDate)}
                        <p className="subtle">{event.location}</p>
                      </Td>
                      <Td label={t("table.status")}>
                        <StatusBadge dot variant={getStatusVariant(event.status)}>
                          {statusLabel(event.status)}
                        </StatusBadge>
                      </Td>
                      <Td label={t("table.publishStatus")}>
                        <StatusBadge dot variant={getStatusVariant(event.publicationStatus)}>
                          {statusLabel(event.publicationStatus)}
                        </StatusBadge>
                      </Td>
                      <Td label={t("table.action")}>
                        <RowActions
                          actions={[
                            {
                              label: t("admin.events.editAction"),
                              href: `/admin/events/${event.id}/edit`,
                            },
                            event.publicationStatus === "PUBLISHED"
                              ? {
                                  label: t("admin.events.unpublish"),
                                  action: unpublishEvent.bind(null, event.id),
                                }
                              : {
                                  label: t("admin.events.publish"),
                                  action: publishEvent.bind(null, event.id),
                                },
                            {
                              label: t("common.delete"),
                              action: deleteEvent.bind(null, event.id),
                              variant: "danger",
                            },
                          ]}
                        />
                      </Td>
                    </ClickableRow>
                  ))
                ) : (
                  <Tr>
                    <Td colSpan={6}>{t("admin.events.empty")}</Td>
                  </Tr>
                )}
              </TBody>
            </Table>
          </BulkEventSelectionForm>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="subtle text-sm">
              {formatText("admin.events.showing", {
                from: String((safePage - 1) * ADMIN_PAGE_SIZE.events + (events.length ? 1 : 0)),
                to: String((safePage - 1) * ADMIN_PAGE_SIZE.events + events.length),
                total: String(totalItems),
              })}
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                aria-label={t("admin.events.prev")}
                aria-disabled={safePage <= 1}
                className={safePage <= 1 ? "pointer-events-none" : ""}
                href={buildPageHref(Math.max(1, safePage - 1), filters)}
                prefix={<ChevronLeft className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
              {visiblePages.map((page, index) => {
                const previous = visiblePages[index - 1];
                const showGap = previous && page - previous > 1;

                return (
                  <div key={page} className="flex items-center gap-2">
                    {showGap ? <span className="subtle px-1 text-sm">...</span> : null}
                    <Button
                      href={buildPageHref(page, filters)}
                      size="sm"
                      variant={page === safePage ? "primary" : "secondary"}
                    >
                      {page}
                    </Button>
                  </div>
                );
              })}
              <Button
                aria-label={t("admin.events.next")}
                aria-disabled={safePage >= totalPages}
                className={safePage >= totalPages ? "pointer-events-none" : ""}
                href={buildPageHref(Math.min(totalPages, safePage + 1), filters)}
                prefix={<ChevronRight className="h-4 w-4" />}
                size="icon"
                variant="secondary"
              />
            </div>
          </div>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}

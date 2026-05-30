import { notFound } from "next/navigation";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";

export const PUBLIC_PANEL_DEFINITIONS = [
  {
    key: "menu",
    label: t("nav.menu"),
    href: "/menu",
    navGroup: "",
    displayOrder: 1,
    navGroupOrder: 1,
  },
  {
    key: "liveMusic",
    label: t("nav.liveMusic"),
    href: "/live-music",
    navGroup: "",
    displayOrder: 2,
    navGroupOrder: 2,
  },
  {
    key: "events",
    label: t("nav.events"),
    href: "/events",
    navGroup: "",
    displayOrder: 3,
    navGroupOrder: 3,
  },
  {
    key: "reservation",
    label: t("nav.reservation"),
    href: "/reservation",
    navGroup: "",
    displayOrder: 4,
    navGroupOrder: 4,
  },
  {
    key: "contact",
    label: t("nav.contact"),
    href: "/contact",
    navGroup: "",
    displayOrder: 5,
    navGroupOrder: 5,
  },
  {
    key: "about",
    label: t("about.eyebrow"),
    href: "/about",
    navGroup: "Jelajah",
    displayOrder: 1,
    navGroupOrder: 6,
  },
  {
    key: "workspace",
    label: t("workspace.eyebrow"),
    href: "/work-space",
    navGroup: "Jelajah",
    displayOrder: 2,
    navGroupOrder: 6,
  },
  {
    key: "promos",
    label: t("promos.eyebrow"),
    href: "/promos",
    navGroup: "Jelajah",
    displayOrder: 3,
    navGroupOrder: 6,
  },
  {
    key: "gallery",
    label: t("nav.gallery"),
    href: "/gallery",
    navGroup: "Jelajah",
    displayOrder: 4,
    navGroupOrder: 6,
  },
  {
    key: "map",
    label: t("map.eyebrow"),
    href: "/map",
    navGroup: "Jelajah",
    displayOrder: 5,
    navGroupOrder: 6,
  },
  {
    key: "socialMedia",
    label: t("social.eyebrow"),
    href: "/social-media",
    navGroup: "Jelajah",
    displayOrder: 6,
    navGroupOrder: 6,
  },
  {
    key: "faq",
    label: t("faq.eyebrow"),
    href: "/faq",
    navGroup: "Bantuan",
    displayOrder: 1,
    navGroupOrder: 7,
  },
] as const;

export type PublicPanelKey = (typeof PUBLIC_PANEL_DEFINITIONS)[number]["key"];

export type PublicPanelConfig = {
  key: PublicPanelKey;
  label: string;
  href: string;
  navGroup: string;
  displayOrder: number;
  navGroupOrder: number;
  isEnabled: boolean;
  showInNavbar: boolean;
};

export type PublicNavGroup = {
  label: string;
  items: PublicPanelConfig[];
  groups: PublicNavGroup[];
};

type PublicPanelRow = {
  key: string;
  label: string;
  href: string;
  navGroup: string;
  displayOrder: number;
  navGroupOrder?: number;
  isEnabled: boolean;
  showInNavbar: boolean;
};

type RawSqlClient = {
  $queryRawUnsafe: <T = unknown>(query: string, ...values: unknown[]) => Promise<T>;
  $executeRawUnsafe: (query: string, ...values: unknown[]) => Promise<unknown>;
};

type PublicPanelsTableState = {
  tableExists: boolean;
  hasNavGroupOrder: boolean;
};

type DraftNavGroup = Omit<PublicNavGroup, "groups"> & {
  groups: DraftNavGroup[];
  order: number;
  itemOrder: number;
  groupMap: Map<string, DraftNavGroup>;
};

function getRawSqlClient() {
  return db as unknown as RawSqlClient;
}

function mergePanelRows(rows: PublicPanelRow[]) {
  const byKey = new Map(rows.map((row) => [row.key, row]));

  return PUBLIC_PANEL_DEFINITIONS.map((definition) => {
    const row = byKey.get(definition.key);

    return {
      key: definition.key,
      label: row?.label ?? definition.label,
      href: row?.href ?? definition.href,
      navGroup: normalizeNavGroup(row?.navGroup ?? definition.navGroup),
      displayOrder: row?.displayOrder ?? definition.displayOrder,
      navGroupOrder: row?.navGroupOrder ?? definition.navGroupOrder,
      isEnabled: row?.isEnabled ?? true,
      showInNavbar: row?.showInNavbar ?? true,
    };
  }).sort((a, b) => a.navGroupOrder - b.navGroupOrder || a.displayOrder - b.displayOrder);
}

function createDraftNavGroup(label: string, order: number, itemOrder: number): DraftNavGroup {
  return {
    label,
    items: [],
    groups: [],
    order,
    itemOrder,
    groupMap: new Map(),
  };
}

function stripDraftNavGroup(group: DraftNavGroup): PublicNavGroup {
  return {
    label: group.label,
    items: group.items.sort((a, b) => a.displayOrder - b.displayOrder),
    groups: group.groups
      .sort(
        (a, b) => a.itemOrder - b.itemOrder || a.order - b.order || a.label.localeCompare(b.label),
      )
      .map(stripDraftNavGroup),
  };
}

function navGroupSegments(value: string) {
  const seen = new Set<string>();

  // Path-based grouping avoids circular parent references while still supporting nested groups.
  return value
    .split(/[/>]+/)
    .map((segment) => segment.trim())
    .filter(Boolean)
    .filter((segment) => {
      if (segment === "Utama") return false;

      const key = segment.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 4);
}

function normalizeNavGroup(value: string) {
  return navGroupSegments(value).join(" / ");
}

function panelStringValue(formData: FormData, key: string, fallback: string) {
  if (!formData.has(key)) return fallback;
  return String(formData.get(key) ?? "").trim();
}

function panelOrderValue(formData: FormData, key: string, fallback: number) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

async function readPublicPanelsRaw() {
  try {
    const state = await getPublicPanelsTableState();
    if (!state.tableExists) return null;

    const navGroupOrderSelect = state.hasNavGroupOrder
      ? `"nav_group_order" AS "navGroupOrder"`
      : `"display_order" AS "navGroupOrder"`;
    const orderBy = state.hasNavGroupOrder
      ? `"nav_group_order" ASC, "display_order" ASC, "created_at" ASC`
      : `"display_order" ASC, "created_at" ASC`;

    return await getRawSqlClient().$queryRawUnsafe<PublicPanelRow[]>(
      `SELECT
        "key",
        "label",
        "href",
        "nav_group" AS "navGroup",
        "display_order" AS "displayOrder",
        ${navGroupOrderSelect},
        "is_enabled" AS "isEnabled",
        "show_in_navbar" AS "showInNavbar"
      FROM "public_panels"
      ORDER BY ${orderBy}`,
    );
  } catch {
    return null;
  }
}

async function getPublicPanelsTableState() {
  try {
    const rows = await getRawSqlClient().$queryRawUnsafe<PublicPanelsTableState[]>(
      `SELECT
        EXISTS (
          SELECT 1
          FROM information_schema.tables
          WHERE table_schema = current_schema()
            AND table_name = 'public_panels'
        ) AS "tableExists",
        EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_schema = current_schema()
            AND table_name = 'public_panels'
            AND column_name = 'nav_group_order'
        ) AS "hasNavGroupOrder"`,
    );

    return {
      tableExists: Boolean(rows[0]?.tableExists),
      hasNavGroupOrder: Boolean(rows[0]?.hasNavGroupOrder),
    };
  } catch {
    return { tableExists: false, hasNavGroupOrder: false };
  }
}

export async function getPublicPanels() {
  const rows = await readPublicPanelsRaw();
  return mergePanelRows(rows ?? []);
}

export async function savePublicPanels(formData: FormData) {
  const panelRows = PUBLIC_PANEL_DEFINITIONS.map((panel, index) => ({
    key: panel.key,
    label: panel.label,
    href: panel.href,
    navGroup: normalizeNavGroup(
      panelStringValue(formData, `panel_group_${panel.key}`, panel.navGroup),
    ),
    displayOrder: panelOrderValue(formData, `panel_order_${panel.key}`, index + 1),
    navGroupOrder: panelOrderValue(formData, `panel_nav_order_${panel.key}`, panel.navGroupOrder),
    isEnabled: formData.has(`panel_enabled_${panel.key}`),
    showInNavbar: formData.has(`panel_nav_${panel.key}`),
  }));
  const groupOrders = new Map<string, number>();

  panelRows.forEach((panel) => {
    if (!panel.navGroup) return;

    const current = groupOrders.get(panel.navGroup);
    if (current === undefined || panel.navGroupOrder < current) {
      groupOrders.set(panel.navGroup, panel.navGroupOrder);
    }
  });

  const normalizedRows = panelRows.map((panel) => ({
    ...panel,
    navGroupOrder: panel.navGroup
      ? (groupOrders.get(panel.navGroup) ?? panel.navGroupOrder)
      : panel.navGroupOrder,
  }));

  try {
    const raw = getRawSqlClient();
    const state = await getPublicPanelsTableState();
    if (!state.tableExists) return false;

    if (!state.hasNavGroupOrder) {
      await Promise.all(
        normalizedRows.map((panel) =>
          raw.$executeRawUnsafe(
            `INSERT INTO "public_panels" ("id", "key", "label", "href", "nav_group", "display_order", "is_enabled", "show_in_navbar", "created_at", "updated_at")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
             ON CONFLICT ("key") DO UPDATE SET
               "label" = EXCLUDED."label",
               "href" = EXCLUDED."href",
               "nav_group" = EXCLUDED."nav_group",
               "display_order" = EXCLUDED."display_order",
               "is_enabled" = EXCLUDED."is_enabled",
               "show_in_navbar" = EXCLUDED."show_in_navbar",
               "updated_at" = CURRENT_TIMESTAMP`,
            randomUUID(),
            panel.key,
            panel.label,
            panel.href,
            panel.navGroup,
            panel.displayOrder,
            panel.isEnabled,
            panel.showInNavbar,
          ),
        ),
      );
      return true;
    }

    await Promise.all(
      normalizedRows.map((panel) =>
        raw.$executeRawUnsafe(
          `INSERT INTO "public_panels" ("id", "key", "label", "href", "nav_group", "display_order", "nav_group_order", "is_enabled", "show_in_navbar", "created_at", "updated_at")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
           ON CONFLICT ("key") DO UPDATE SET
             "label" = EXCLUDED."label",
             "href" = EXCLUDED."href",
             "nav_group" = EXCLUDED."nav_group",
             "display_order" = EXCLUDED."display_order",
             "nav_group_order" = EXCLUDED."nav_group_order",
             "is_enabled" = EXCLUDED."is_enabled",
             "show_in_navbar" = EXCLUDED."show_in_navbar",
             "updated_at" = CURRENT_TIMESTAMP`,
          randomUUID(),
          panel.key,
          panel.label,
          panel.href,
          panel.navGroup,
          panel.displayOrder,
          panel.navGroupOrder,
          panel.isEnabled,
          panel.showInNavbar,
        ),
      ),
    );
    return true;
  } catch {
    // Table is not available until the migration is applied. Keep admin pages usable.
    return false;
  }
}

export async function getPublicNavGroups() {
  const panels = await getPublicPanels();
  const rootGroups: DraftNavGroup[] = [];
  const rootGroupMap = new Map<string, DraftNavGroup>();

  panels
    .filter((panel) => panel.isEnabled && panel.showInNavbar)
    .forEach((panel) => {
      const segments = navGroupSegments(panel.navGroup);

      if (!segments.length) {
        const directGroup = createDraftNavGroup("", panel.navGroupOrder, panel.displayOrder);
        directGroup.items.push(panel);
        rootGroups.push(directGroup);
        return;
      }

      let groupMap = rootGroupMap;
      let groups = rootGroups;
      let currentGroup: DraftNavGroup | undefined;

      for (const [depth, segment] of segments.entries()) {
        const key = segment.toLowerCase();
        const order = depth === 0 ? panel.navGroupOrder : panel.displayOrder;
        let group = groupMap.get(key);

        if (!group) {
          group = createDraftNavGroup(segment, order, panel.displayOrder);
          groupMap.set(key, group);
          groups.push(group);
        }

        group.order = Math.min(group.order, order);
        group.itemOrder = Math.min(group.itemOrder, panel.displayOrder);
        currentGroup = group;
        groupMap = group.groupMap;
        groups = group.groups;
      }

      currentGroup?.items.push(panel);
    });

  return rootGroups
    .sort(
      (a, b) => a.order - b.order || a.itemOrder - b.itemOrder || a.label.localeCompare(b.label),
    )
    .map(stripDraftNavGroup);
}

export async function isPublicPanelEnabled(key: PublicPanelKey) {
  const panels = await getPublicPanels();
  return panels.find((panel) => panel.key === key)?.isEnabled ?? true;
}

export async function requirePublicPanel(key: PublicPanelKey) {
  if (!(await isPublicPanelEnabled(key))) notFound();
}

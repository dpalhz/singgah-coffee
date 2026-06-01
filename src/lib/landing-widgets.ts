import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";

export const LANDING_WIDGET_DEFINITIONS = [
  {
    key: "hero",
    label: t("admin.landing.widget.hero.label"),
    description: t("admin.landing.widget.hero.description"),
    displayOrder: 1,
    defaultEnabled: true,
    defaultTemplateKey: "classic",
    templates: [
      {
        key: "classic",
        label: t("admin.landing.template.hero.classic.label"),
        description: t("admin.landing.template.hero.classic.description"),
      },
      {
        key: "editorial",
        label: t("admin.landing.template.hero.editorial.label"),
        description: t("admin.landing.template.hero.editorial.description"),
      },
    ],
  },
  {
    key: "categoryBar",
    label: t("admin.landing.widget.categoryBar.label"),
    description: t("admin.landing.widget.categoryBar.description"),
    displayOrder: 2,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "links",
        label: t("admin.landing.template.categoryBar.links.label"),
        description: t("admin.landing.template.categoryBar.links.description"),
      },
    ],
  },
  {
    key: "highlights",
    label: t("admin.landing.widget.highlights.label"),
    description: t("admin.landing.widget.highlights.description"),
    displayOrder: 3,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "numbered",
        label: t("admin.landing.template.highlights.numbered.label"),
        description: t("admin.landing.template.highlights.numbered.description"),
      },
    ],
  },
  {
    key: "featuredMenu",
    label: t("admin.landing.widget.featuredMenu.label"),
    description: t("admin.landing.widget.featuredMenu.description"),
    displayOrder: 4,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "spotlight",
        label: t("admin.landing.template.featuredMenu.spotlight.label"),
        description: t("admin.landing.template.featuredMenu.spotlight.description"),
      },
    ],
  },
  {
    key: "musicEvents",
    label: t("admin.landing.widget.musicEvents.label"),
    description: t("admin.landing.widget.musicEvents.description"),
    displayOrder: 5,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "stacked",
        label: t("admin.landing.template.musicEvents.stacked.label"),
        description: t("admin.landing.template.musicEvents.stacked.description"),
      },
    ],
  },
  {
    key: "gallery",
    label: t("admin.landing.widget.gallery.label"),
    description: t("admin.landing.widget.gallery.description"),
    displayOrder: 6,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "mosaic",
        label: t("admin.landing.template.gallery.mosaic.label"),
        description: t("admin.landing.template.gallery.mosaic.description"),
      },
    ],
  },
  {
    key: "feedback",
    label: t("admin.landing.widget.feedback.label"),
    description: t("admin.landing.widget.feedback.description"),
    displayOrder: 7,
    defaultEnabled: true,
    defaultTemplateKey: "horizon",
    templates: [
      {
        key: "horizon",
        label: t("admin.landing.template.feedback.horizon.label"),
        description: t("admin.landing.template.feedback.horizon.description"),
      },
      {
        key: "spotlight",
        label: t("admin.landing.template.feedback.spotlight.label"),
        description: t("admin.landing.template.feedback.spotlight.description"),
      },
      {
        key: "ledger",
        label: t("admin.landing.template.feedback.ledger.label"),
        description: t("admin.landing.template.feedback.ledger.description"),
      },
    ],
  },
  {
    key: "reserveCta",
    label: t("admin.landing.widget.reserveCta.label"),
    description: t("admin.landing.widget.reserveCta.description"),
    displayOrder: 8,
    defaultEnabled: true,
    defaultTemplateKey: "default",
    templates: [
      {
        key: "default",
        label: t("admin.landing.template.default.label"),
        description: t("admin.landing.template.default.description"),
      },
      {
        key: "split",
        label: t("admin.landing.template.reserveCta.split.label"),
        description: t("admin.landing.template.reserveCta.split.description"),
      },
    ],
  },
] as const;

export type LandingWidgetKey = (typeof LANDING_WIDGET_DEFINITIONS)[number]["key"];
export type LandingWidgetTemplateKey = string;

export type LandingWidgetTemplateConfig = {
  key: LandingWidgetTemplateKey;
  label: string;
  description: string;
};

export type LandingWidgetConfig = {
  key: LandingWidgetKey;
  label: string;
  description: string;
  displayOrder: number;
  isEnabled: boolean;
  templateKey: LandingWidgetTemplateKey;
  templates: LandingWidgetTemplateConfig[];
};

type LandingWidgetRow = {
  key: string;
  label: string;
  description: string | null;
  displayOrder: number;
  isEnabled: boolean;
  templateKey: string | null;
};

type LandingWidgetTableState = {
  tableExists: boolean;
  hasTemplateKey: boolean;
};

type RawSqlClient = {
  $queryRawUnsafe: <T = unknown>(query: string, ...values: unknown[]) => Promise<T>;
  $executeRawUnsafe: (query: string, ...values: unknown[]) => Promise<unknown>;
};

function getRawSqlClient() {
  return db as unknown as RawSqlClient;
}

function getLandingWidgetDefinition(key: string) {
  return LANDING_WIDGET_DEFINITIONS.find((widget) => widget.key === key);
}

function getTemplateDefinition(widgetKey: string, templateKey: string) {
  return getLandingWidgetDefinition(widgetKey)?.templates.find(
    (template) => template.key === templateKey,
  );
}

function normalizeTemplateKey(
  definition: (typeof LANDING_WIDGET_DEFINITIONS)[number],
  templateKey?: string | null,
) {
  if (templateKey && definition.templates.some((template) => template.key === templateKey)) {
    return templateKey;
  }

  return definition.defaultTemplateKey;
}

function mergeLandingWidgetRows(rows: LandingWidgetRow[]) {
  const byKey = new Map(rows.map((row) => [row.key, row]));

  return LANDING_WIDGET_DEFINITIONS.map((definition) => {
    const row = byKey.get(definition.key);

    return {
      key: definition.key,
      label: row?.label ?? definition.label,
      description: row?.description ?? definition.description,
      displayOrder: row?.displayOrder ?? definition.displayOrder,
      isEnabled: row?.isEnabled ?? definition.defaultEnabled,
      templateKey: normalizeTemplateKey(definition, row?.templateKey),
      templates: definition.templates.map((template) => ({ ...template })),
    };
  }).sort((a, b) => a.displayOrder - b.displayOrder);
}

function widgetOrderValue(formData: FormData, key: string, fallback: number) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

async function getLandingWidgetsTableState() {
  try {
    const rows = await getRawSqlClient().$queryRawUnsafe<LandingWidgetTableState[]>(
      `SELECT
        EXISTS (
          SELECT 1
          FROM information_schema.tables
          WHERE table_schema = current_schema()
            AND table_name = 'landing_widgets'
        ) AS "tableExists",
        EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_schema = current_schema()
            AND table_name = 'landing_widgets'
            AND column_name = 'template_key'
        ) AS "hasTemplateKey"`,
    );

    return {
      tableExists: Boolean(rows[0]?.tableExists),
      hasTemplateKey: Boolean(rows[0]?.hasTemplateKey),
    };
  } catch {
    return { tableExists: false, hasTemplateKey: false };
  }
}

async function readLandingWidgetsRaw() {
  try {
    const state = await getLandingWidgetsTableState();
    if (!state.tableExists) return null;
    const templateKeySelect = state.hasTemplateKey
      ? `"template_key" AS "templateKey"`
      : `NULL AS "templateKey"`;

    return await getRawSqlClient().$queryRawUnsafe<LandingWidgetRow[]>(
      `SELECT
        "key",
        "label",
        "description",
        "display_order" AS "displayOrder",
        "is_enabled" AS "isEnabled",
        ${templateKeySelect}
      FROM "landing_widgets"
      ORDER BY "display_order" ASC, "created_at" ASC`,
    );
  } catch {
    return null;
  }
}

export async function getLandingWidgets() {
  const rows = await readLandingWidgetsRaw();
  return mergeLandingWidgetRows(rows ?? []);
}

export async function saveLandingWidgets(formData: FormData) {
  const widgetRows = LANDING_WIDGET_DEFINITIONS.map((widget, index) => ({
    key: widget.key,
    label: widget.label,
    description: widget.description,
    displayOrder: widgetOrderValue(formData, `widget_order_${widget.key}`, index + 1),
    isEnabled: formData.has(`widget_enabled_${widget.key}`),
    templateKey: widget.defaultTemplateKey,
  }));

  try {
    const raw = getRawSqlClient();
    const state = await getLandingWidgetsTableState();
    if (!state.tableExists) return false;

    await Promise.all(
      widgetRows.map((widget) => {
        if (state.hasTemplateKey) {
          return raw.$executeRawUnsafe(
            `INSERT INTO "landing_widgets" ("id", "key", "label", "description", "display_order", "template_key", "is_enabled", "created_at", "updated_at")
             VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
             ON CONFLICT ("key") DO UPDATE SET
               "label" = EXCLUDED."label",
               "description" = EXCLUDED."description",
               "display_order" = EXCLUDED."display_order",
               "template_key" = EXCLUDED."template_key",
               "is_enabled" = EXCLUDED."is_enabled",
               "updated_at" = CURRENT_TIMESTAMP`,
            randomUUID(),
            widget.key,
            widget.label,
            widget.description,
            widget.displayOrder,
            widget.templateKey,
            widget.isEnabled,
          );
        }
        return raw.$executeRawUnsafe(
          `INSERT INTO "landing_widgets" ("id", "key", "label", "description", "display_order", "is_enabled", "created_at", "updated_at")
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
           ON CONFLICT ("key") DO UPDATE SET
             "label" = EXCLUDED."label",
             "description" = EXCLUDED."description",
             "display_order" = EXCLUDED."display_order",
             "is_enabled" = EXCLUDED."is_enabled",
             "updated_at" = CURRENT_TIMESTAMP`,
          randomUUID(),
          widget.key,
          widget.label,
          widget.description,
          widget.displayOrder,
          widget.isEnabled,
        );
      }),
    );

    return true;
  } catch {
    return false;
  }
}

export async function setLandingWidgetVisibility(key: LandingWidgetKey, isEnabled: boolean) {
  const definition = getLandingWidgetDefinition(key);
  if (!definition) return false;

  try {
    const raw = getRawSqlClient();
    const state = await getLandingWidgetsTableState();
    if (!state.tableExists) return false;

    await raw.$executeRawUnsafe(
      `INSERT INTO "landing_widgets" ("id", "key", "label", "description", "display_order", "is_enabled", "created_at", "updated_at")
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT ("key") DO UPDATE SET
         "label" = EXCLUDED."label",
         "description" = EXCLUDED."description",
         "is_enabled" = EXCLUDED."is_enabled",
         "updated_at" = CURRENT_TIMESTAMP`,
      randomUUID(),
      definition.key,
      definition.label,
      definition.description,
      definition.displayOrder,
      isEnabled,
    );

    return true;
  } catch {
    return false;
  }
}

export async function setLandingWidgetTemplate(
  key: LandingWidgetKey,
  templateKey: LandingWidgetTemplateKey,
) {
  const definition = getLandingWidgetDefinition(key);
  const template = getTemplateDefinition(key, templateKey);
  if (!definition || !template) return false;

  try {
    const raw = getRawSqlClient();
    const state = await getLandingWidgetsTableState();
    if (!state.tableExists || !state.hasTemplateKey) return false;

    await raw.$executeRawUnsafe(
      `INSERT INTO "landing_widgets" ("id", "key", "label", "description", "display_order", "template_key", "is_enabled", "created_at", "updated_at")
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT ("key") DO UPDATE SET
         "label" = EXCLUDED."label",
         "description" = EXCLUDED."description",
         "template_key" = EXCLUDED."template_key",
         "updated_at" = CURRENT_TIMESTAMP`,
      randomUUID(),
      definition.key,
      definition.label,
      definition.description,
      definition.displayOrder,
      template.key,
      definition.defaultEnabled,
    );

    return true;
  } catch {
    return false;
  }
}

export async function reorderLandingWidgets(keys: LandingWidgetKey[]) {
  const orderedKeys = keys.filter((key, index) => keys.indexOf(key) === index);
  const definitions = orderedKeys
    .map((key) => getLandingWidgetDefinition(key))
    .filter((widget): widget is (typeof LANDING_WIDGET_DEFINITIONS)[number] => Boolean(widget));

  if (definitions.length !== LANDING_WIDGET_DEFINITIONS.length) return false;

  try {
    const raw = getRawSqlClient();
    const state = await getLandingWidgetsTableState();
    if (!state.tableExists) return false;

    await Promise.all(
      definitions.map((definition, index) =>
        raw.$executeRawUnsafe(
          `INSERT INTO "landing_widgets" ("id", "key", "label", "description", "display_order", "is_enabled", "created_at", "updated_at")
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
           ON CONFLICT ("key") DO UPDATE SET
             "label" = EXCLUDED."label",
             "description" = EXCLUDED."description",
             "display_order" = EXCLUDED."display_order",
             "updated_at" = CURRENT_TIMESTAMP`,
          randomUUID(),
          definition.key,
          definition.label,
          definition.description,
          index + 1,
          definition.defaultEnabled,
        ),
      ),
    );

    return true;
  } catch {
    return false;
  }
}

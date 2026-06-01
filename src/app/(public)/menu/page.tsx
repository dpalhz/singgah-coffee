import { PublicMenuBrowser } from "@/components/site/PublicMenuBrowser";
import { t } from "@/lib/i18n";
import {
  getPublicMenuCategories,
  getPublicMenuPage,
  parsePublicMenuFilters,
} from "@/lib/public-menu";
import { requirePublicPanel } from "@/lib/public-panels";
import { PageHero } from "@/components/site/PageHero";

function toUrlSearchParams(params: Record<string, string | string[] | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (!value) return;
    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, item));
      return;
    }
    searchParams.set(key, value);
  });

  return searchParams;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePublicPanel("menu");
  const filters = parsePublicMenuFilters(toUrlSearchParams(await searchParams));
  const [categories, initialPage] = await Promise.all([
    getPublicMenuCategories(),
    getPublicMenuPage(filters),
  ]);

  return (
    <>
      <PageHero
        eyebrow={t("menu.eyebrow")}
        title={t("menu.title")}
        description={t("menu.description")}
      />
      <PublicMenuBrowser
        categories={categories}
        initialFilters={filters}
        initialPage={initialPage}
      />
    </>
  );
}

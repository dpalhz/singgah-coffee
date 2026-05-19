import { AdminShell } from "@/components/admin/AdminShell";
import { Reveal } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { updateSettings } from "./actions";

export default async function Page() {
  const [s, c, m] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
    db.mapEmbed.findFirst(),
  ]);
  return (
    <AdminShell title={t("admin.settings.title")}>
      <Reveal>
        <form action={updateSettings} className="card grid max-w-3xl gap-5 p-6">
          <div>
            <h2 className="text-xl font-black">{t("admin.settings.siteTitle")}</h2>
            <p className="subtle mt-1 text-sm">{t("meta.description")}</p>
          </div>
          <input
            className="input"
            name="siteName"
            defaultValue={s?.siteName ?? ""}
            placeholder={t("admin.settings.siteName")}
          />
          <input
            className="input"
            name="seoTitle"
            defaultValue={s?.seoTitle ?? ""}
            placeholder={t("admin.settings.seoTitle")}
          />
          <textarea
            className="input"
            name="seoDescription"
            defaultValue={s?.seoDescription ?? ""}
            placeholder={t("admin.settings.seoDescription")}
          />
          <textarea
            className="input"
            name="footerText"
            defaultValue={s?.footerText ?? ""}
            placeholder={t("admin.settings.footerText")}
          />
          <input
            className="input"
            name="defaultWhatsapp"
            defaultValue={s?.defaultWhatsapp ?? ""}
            placeholder={t("admin.settings.defaultWhatsapp")}
          />

          <div className="border-line mt-3 border-t pt-6">
            <h2 className="text-xl font-black">{t("admin.settings.contactTitle")}</h2>
            <p className="subtle mt-1 text-sm">{t("map.description")}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              className="input"
              name="contactEmail"
              defaultValue={c?.email ?? ""}
              placeholder={t("admin.settings.contactEmail")}
            />
            <input
              className="input"
              name="contactWhatsapp"
              defaultValue={c?.whatsapp ?? ""}
              placeholder={t("admin.settings.contactWhatsapp")}
            />
          </div>
          <textarea
            className="input"
            name="address"
            defaultValue={c?.address ?? ""}
            placeholder={t("admin.settings.address")}
          />
          <input
            className="input"
            name="openingHours"
            defaultValue={c?.openingHours ?? ""}
            placeholder={t("admin.settings.openingHours")}
          />
          <input
            className="input"
            name="googleMapsUrl"
            defaultValue={c?.googleMapsUrl ?? ""}
            placeholder={t("admin.settings.googleMapsUrl")}
          />
          <input
            className="input"
            name="mapTitle"
            defaultValue={m?.title ?? ""}
            placeholder={t("admin.settings.mapTitle")}
          />
          <textarea
            className="input"
            name="mapDescription"
            defaultValue={m?.description ?? ""}
            placeholder={t("admin.settings.mapDescription")}
          />
          <input
            className="input"
            name="mapEmbedUrl"
            defaultValue={m?.embedUrl ?? ""}
            placeholder={t("admin.settings.mapEmbedUrl")}
          />
          <input
            className="input"
            name="mapThumbnailUrl"
            defaultValue={m?.thumbnailUrl ?? ""}
            placeholder={t("admin.settings.mapThumbnailUrl")}
          />
          <Button type="submit" variant="primary">
            {t("admin.settings.save")}
          </Button>
        </form>
      </Reveal>
    </AdminShell>
  );
}

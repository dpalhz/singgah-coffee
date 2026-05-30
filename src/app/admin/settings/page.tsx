import { Eye, Globe, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PublicPanelGroupManager } from "@/components/admin/PublicPanelGroupManager";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { getPublicPanels } from "@/lib/public-panels";
import { updateSettings } from "./actions";

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,white)] text-[var(--accent)]">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="text-lg font-black">{title}</h2>
        <p className="subtle mt-0.5 text-sm">{description}</p>
      </div>
    </div>
  );
}

export default async function Page() {
  const [s, c, m, panels] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
    db.mapEmbed.findFirst(),
    getPublicPanels(),
  ]);
  const panelGroupOptions = Array.from(
    new Set(["Jelajah", "Bantuan", ...panels.map((panel) => panel.navGroup).filter(Boolean)]),
  );

  return (
    <AdminShell title={t("admin.settings.title")}>
      <form action={updateSettings} className="grid gap-6">
        <Stagger className="grid gap-6">
          {/* SEO & Website */}
          <StaggerItem>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Nama brand, judul SEO, deskripsi meta, dan teks footer."
                icon={Globe}
                title={t("admin.settings.siteTitle")}
              />

              <div className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field htmlFor="siteName" label={t("admin.settings.siteName")}>
                    <Input
                      defaultValue={s?.siteName ?? ""}
                      id="siteName"
                      name="siteName"
                      placeholder="Singgah Coffee & Eatery"
                    />
                  </Field>
                  <Field htmlFor="seoTitle" label={t("admin.settings.seoTitle")}>
                    <Input
                      defaultValue={s?.seoTitle ?? ""}
                      id="seoTitle"
                      name="seoTitle"
                      placeholder="Singgah Coffee — Kopi, Kerja, Komunitas"
                    />
                  </Field>
                </div>

                <Field
                  description="Muncul di hasil pencarian Google."
                  htmlFor="seoDescription"
                  label={t("admin.settings.seoDescription")}
                >
                  <Textarea
                    defaultValue={s?.seoDescription ?? ""}
                    id="seoDescription"
                    name="seoDescription"
                    placeholder="Kopi, makanan, ruang kerja, live music, dan ruang komunitas di Padang."
                  />
                </Field>

                <Field
                  description="Ditampilkan di bagian bawah setiap halaman."
                  htmlFor="footerText"
                  label={t("admin.settings.footerText")}
                >
                  <Textarea
                    defaultValue={s?.footerText ?? ""}
                    id="footerText"
                    name="footerText"
                    placeholder="© 2026 Singgah Coffee & Eatery. All rights reserved."
                  />
                </Field>

                <Field
                  description="Nomor WhatsApp default untuk tombol kontak global."
                  htmlFor="defaultWhatsapp"
                  label={t("admin.settings.defaultWhatsapp")}
                >
                  <Input
                    defaultValue={s?.defaultWhatsapp ?? ""}
                    id="defaultWhatsapp"
                    name="defaultWhatsapp"
                    placeholder="6281234567890"
                  />
                </Field>
              </div>
            </section>
          </StaggerItem>

          {/* Contact */}
          <StaggerItem>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Info kontak, alamat, jam buka, dan link Google Maps."
                icon={MessageCircle}
                title={t("admin.settings.contactTitle")}
              />

              <div className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field htmlFor="contactEmail" label={t("admin.settings.contactEmail")}>
                    <Input
                      defaultValue={c?.email ?? ""}
                      id="contactEmail"
                      name="contactEmail"
                      placeholder="hello@singgah.coffee"
                      type="email"
                    />
                  </Field>
                  <Field htmlFor="contactWhatsapp" label={t("admin.settings.contactWhatsapp")}>
                    <Input
                      defaultValue={c?.whatsapp ?? ""}
                      id="contactWhatsapp"
                      name="contactWhatsapp"
                      placeholder="6281234567890"
                    />
                  </Field>
                </div>

                <Field htmlFor="address" label={t("admin.settings.address")}>
                  <Textarea
                    defaultValue={c?.address ?? ""}
                    id="address"
                    name="address"
                    placeholder="Jl. Contoh No. 1, Padang, Sumatera Barat"
                  />
                </Field>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field
                    description="Format: 08:00 - 23:00"
                    htmlFor="openingHours"
                    label={t("admin.settings.openingHours")}
                  >
                    <Input
                      defaultValue={c?.openingHours ?? ""}
                      id="openingHours"
                      name="openingHours"
                      placeholder="08:00 - 23:00"
                    />
                  </Field>
                  <Field
                    description="Link tombol 'Buka di Maps'."
                    htmlFor="googleMapsUrl"
                    label={t("admin.settings.googleMapsUrl")}
                  >
                    <Input
                      defaultValue={c?.googleMapsUrl ?? ""}
                      id="googleMapsUrl"
                      name="googleMapsUrl"
                      placeholder="https://maps.google.com/..."
                      type="url"
                    />
                  </Field>
                </div>
              </div>
            </section>
          </StaggerItem>

          {/* Public Panels */}
          <StaggerItem>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description={t("admin.panels.settingsDescription")}
                icon={Eye}
                title={t("admin.panels.title")}
              />

              <PublicPanelGroupManager embedded groups={panelGroupOptions} />

              <div className="grid gap-5">
                {panels.map((panel, index) => (
                  <div
                    className="grid min-w-0 gap-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 2xl:grid-cols-[minmax(12rem,1fr)_minmax(28rem,38rem)_minmax(8.5rem,10rem)] 2xl:items-start"
                    key={panel.key}
                  >
                    <div className="min-w-0">
                      <p className="font-black">{panel.label}</p>
                      <p className="subtle mt-1 text-sm">
                        {panel.href} · {panel.navGroup || t("admin.panels.directNav")}
                      </p>
                    </div>

                    <div className="border-line grid min-w-0 gap-4 rounded-xl border bg-[var(--page)] p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_minmax(5.75rem,7rem)_minmax(5.75rem,7rem)] md:grid-rows-[auto_auto_auto] md:items-start md:gap-x-4 md:gap-y-2.5">
                      <Field
                        className="md:contents"
                        description={t("admin.panels.groupHelp")}
                        descriptionClassName="md:col-start-1 md:row-start-3"
                        htmlFor={`settings_panel_group_${panel.key}`}
                        label={t("admin.panels.group")}
                        labelClassName="md:col-start-1 md:row-start-1"
                      >
                        <Input
                          className="md:col-start-1 md:row-start-2"
                          defaultValue={panel.navGroup}
                          id={`settings_panel_group_${panel.key}`}
                          name={`panel_group_${panel.key}`}
                          placeholder={t("admin.panels.groupPlaceholder")}
                        />
                      </Field>

                      <Field
                        className="md:contents"
                        htmlFor={`settings_panel_nav_order_${panel.key}`}
                        label={t("admin.panels.navOrder")}
                        labelClassName="md:col-start-2 md:row-start-1"
                      >
                        <Select
                          className="md:col-start-2 md:row-start-2"
                          defaultValue={String(panel.navGroupOrder || index + 1)}
                          id={`settings_panel_nav_order_${panel.key}`}
                          name={`panel_nav_order_${panel.key}`}
                        >
                          {panels.map((item, orderIndex) => (
                            <option key={item.key} value={orderIndex + 1}>
                              {orderIndex + 1}
                            </option>
                          ))}
                        </Select>
                        <span className="hidden md:col-start-2 md:row-start-3 md:block" />
                      </Field>

                      <Field
                        className="md:contents"
                        htmlFor={`settings_panel_order_${panel.key}`}
                        label={t("admin.panels.itemOrder")}
                        labelClassName="md:col-start-3 md:row-start-1"
                      >
                        <Select
                          className="md:col-start-3 md:row-start-2"
                          defaultValue={String(panel.displayOrder || index + 1)}
                          id={`settings_panel_order_${panel.key}`}
                          name={`panel_order_${panel.key}`}
                        >
                          {panels.map((item, orderIndex) => (
                            <option key={item.key} value={orderIndex + 1}>
                              {orderIndex + 1}
                            </option>
                          ))}
                        </Select>
                        <span className="hidden md:col-start-3 md:row-start-3 md:block" />
                      </Field>
                    </div>

                    <div className="border-line grid min-w-0 gap-3 rounded-xl border bg-[var(--page)] p-3 sm:p-4">
                      <label className="flex min-h-10 min-w-0 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--surface)]">
                        <input
                          className="shrink-0 accent-[var(--accent)]"
                          defaultChecked={panel.isEnabled}
                          name={`panel_enabled_${panel.key}`}
                          type="checkbox"
                        />
                        <span className="min-w-0 break-words">{t("admin.panels.active")}</span>
                      </label>

                      <label className="flex min-h-10 min-w-0 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--surface)]">
                        <input
                          className="shrink-0 accent-[var(--accent)]"
                          defaultChecked={panel.showInNavbar}
                          name={`panel_nav_${panel.key}`}
                          type="checkbox"
                        />
                        <span className="min-w-0 break-words">{t("admin.panels.showInNav")}</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </StaggerItem>

          {/* Map Embed */}
          <StaggerItem>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Konfigurasi embed peta yang tampil di halaman lokasi."
                icon={MapPin}
                title="Peta & Embed"
              />

              <div className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field htmlFor="mapTitle" label={t("admin.settings.mapTitle")}>
                    <Input
                      defaultValue={m?.title ?? ""}
                      id="mapTitle"
                      name="mapTitle"
                      placeholder="Lokasi Singgah Coffee"
                    />
                  </Field>
                  <Field
                    description="URL gambar thumbnail peta."
                    htmlFor="mapThumbnailUrl"
                    label={t("admin.settings.mapThumbnailUrl")}
                  >
                    <Input
                      defaultValue={m?.thumbnailUrl ?? ""}
                      id="mapThumbnailUrl"
                      name="mapThumbnailUrl"
                      placeholder="https://..."
                      type="url"
                    />
                  </Field>
                </div>

                <Field htmlFor="mapDescription" label={t("admin.settings.mapDescription")}>
                  <Textarea
                    defaultValue={m?.description ?? ""}
                    id="mapDescription"
                    name="mapDescription"
                    placeholder="Deskripsi singkat tentang lokasi."
                  />
                </Field>

                <Field
                  description="URL iframe embed dari Google Maps. Paste dari Google Maps > Share > Embed."
                  htmlFor="mapEmbedUrl"
                  label={t("admin.settings.mapEmbedUrl")}
                >
                  <Input
                    defaultValue={m?.embedUrl ?? ""}
                    id="mapEmbedUrl"
                    name="mapEmbedUrl"
                    placeholder="https://www.google.com/maps/embed?pb=..."
                    type="url"
                  />
                </Field>
              </div>
            </section>
          </StaggerItem>

          {/* Submit */}
          <StaggerItem>
            <div className="flex justify-end">
              <Button prefix={<Settings2 className="h-4 w-4" />} type="submit" variant="primary">
                {t("admin.settings.save")}
              </Button>
            </div>
          </StaggerItem>
        </Stagger>
      </form>
    </AdminShell>
  );
}

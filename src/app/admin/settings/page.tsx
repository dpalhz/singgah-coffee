import { ChevronDown, Eye, Globe, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PublicPanelGroupManager } from "@/components/admin/PublicPanelGroupManager";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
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

function FormField({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="grid gap-1.5 self-start">
      <label className="text-sm font-bold text-[var(--primary)]">{label}</label>
      {children}
      {hint ? <p className="subtle text-xs">{hint}</p> : null}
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
                  <FormField label={t("admin.settings.siteName")}>
                    <input
                      className="input"
                      defaultValue={s?.siteName ?? ""}
                      name="siteName"
                      placeholder="Singgah Coffee & Eatery"
                    />
                  </FormField>
                  <FormField label={t("admin.settings.seoTitle")}>
                    <input
                      className="input"
                      defaultValue={s?.seoTitle ?? ""}
                      name="seoTitle"
                      placeholder="Singgah Coffee — Kopi, Kerja, Komunitas"
                    />
                  </FormField>
                </div>

                <FormField hint="Muncul di hasil pencarian Google." label={t("admin.settings.seoDescription")}>
                  <textarea
                    className="input min-h-20 resize-y"
                    defaultValue={s?.seoDescription ?? ""}
                    name="seoDescription"
                    placeholder="Kopi, makanan, ruang kerja, live music, dan ruang komunitas di Padang."
                  />
                </FormField>

                <FormField hint="Ditampilkan di bagian bawah setiap halaman." label={t("admin.settings.footerText")}>
                  <textarea
                    className="input min-h-20 resize-y"
                    defaultValue={s?.footerText ?? ""}
                    name="footerText"
                    placeholder="© 2026 Singgah Coffee & Eatery. All rights reserved."
                  />
                </FormField>

                <FormField hint="Nomor WhatsApp default untuk tombol kontak global." label={t("admin.settings.defaultWhatsapp")}>
                  <input
                    className="input"
                    defaultValue={s?.defaultWhatsapp ?? ""}
                    name="defaultWhatsapp"
                    placeholder="6281234567890"
                  />
                </FormField>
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
                  <FormField label={t("admin.settings.contactEmail")}>
                    <input
                      className="input"
                      defaultValue={c?.email ?? ""}
                      name="contactEmail"
                      placeholder="hello@singgah.coffee"
                      type="email"
                    />
                  </FormField>
                  <FormField label={t("admin.settings.contactWhatsapp")}>
                    <input
                      className="input"
                      defaultValue={c?.whatsapp ?? ""}
                      name="contactWhatsapp"
                      placeholder="6281234567890"
                    />
                  </FormField>
                </div>

                <FormField label={t("admin.settings.address")}>
                  <textarea
                    className="input min-h-20 resize-y"
                    defaultValue={c?.address ?? ""}
                    name="address"
                    placeholder="Jl. Contoh No. 1, Padang, Sumatera Barat"
                  />
                </FormField>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField hint="Format: 08:00 - 23:00" label={t("admin.settings.openingHours")}>
                    <input
                      className="input"
                      defaultValue={c?.openingHours ?? ""}
                      name="openingHours"
                      placeholder="08:00 - 23:00"
                    />
                  </FormField>
                  <FormField hint="Link tombol 'Buka di Maps'." label={t("admin.settings.googleMapsUrl")}>
                    <input
                      className="input"
                      defaultValue={c?.googleMapsUrl ?? ""}
                      name="googleMapsUrl"
                      placeholder="https://maps.google.com/..."
                      type="url"
                    />
                  </FormField>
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

              <PublicPanelGroupManager
                embedded
                groups={panelGroupOptions}
              />

              <div className="grid gap-5">
                {panels.map((panel, index) => (
                  <div
                    className="grid gap-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 xl:grid-cols-[minmax(0,1fr)_minmax(30rem,42rem)_10rem] xl:items-start"
                    key={panel.key}
                  >
                    <div className="min-w-0">
                      <p className="font-black">{panel.label}</p>
                      <p className="subtle mt-1 text-sm">
                        {panel.href} · {panel.navGroup || t("admin.panels.directNav")}
                      </p>
                    </div>

                    <div className="border-line grid gap-5 rounded-xl border bg-[var(--page)] p-4 md:grid-cols-[minmax(14rem,1fr)_9rem_9rem] md:grid-rows-[auto_auto_auto] md:items-start md:gap-x-5 md:gap-y-2.5">
                      <div className="grid gap-2.5 text-sm font-bold md:contents">
                        <label
                          className="subtle md:col-start-1 md:row-start-1"
                          htmlFor={`settings_panel_group_${panel.key}`}
                        >
                          {t("admin.panels.group")}
                        </label>
                        <input
                          className="border-line bg-page h-11 rounded-xl border px-3 text-sm font-bold outline-none transition focus:border-[var(--accent)] md:col-start-1 md:row-start-2"
                          defaultValue={panel.navGroup}
                          id={`settings_panel_group_${panel.key}`}
                          name={`panel_group_${panel.key}`}
                          placeholder={t("admin.panels.groupPlaceholder")}
                        />
                        <span className="subtle text-xs font-semibold md:col-start-1 md:row-start-3">
                          {t("admin.panels.groupHelp")}
                        </span>
                      </div>

                      <div className="grid gap-2.5 text-sm font-bold md:contents">
                        <label
                          className="subtle md:col-start-2 md:row-start-1"
                          htmlFor={`settings_panel_nav_order_${panel.key}`}
                        >
                          {t("admin.panels.navOrder")}
                        </label>
                        <div className="relative md:col-start-2 md:row-start-2">
                          <select
                            className="border-line bg-page h-11 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                            defaultValue={String(panel.navGroupOrder || index + 1)}
                            id={`settings_panel_nav_order_${panel.key}`}
                            name={`panel_nav_order_${panel.key}`}
                          >
                            {panels.map((item, orderIndex) => (
                              <option key={item.key} value={orderIndex + 1}>
                                {orderIndex + 1}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                        </div>
                        <span className="hidden md:col-start-2 md:row-start-3 md:block" />
                      </div>

                      <div className="grid gap-2.5 text-sm font-bold md:contents">
                        <label
                          className="subtle md:col-start-3 md:row-start-1"
                          htmlFor={`settings_panel_order_${panel.key}`}
                        >
                          {t("admin.panels.itemOrder")}
                        </label>
                        <div className="relative md:col-start-3 md:row-start-2">
                          <select
                            className="border-line bg-page h-11 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-bold outline-none transition focus:border-[var(--accent)]"
                            defaultValue={String(panel.displayOrder || index + 1)}
                            id={`settings_panel_order_${panel.key}`}
                            name={`panel_order_${panel.key}`}
                          >
                            {panels.map((item, orderIndex) => (
                              <option key={item.key} value={orderIndex + 1}>
                                {orderIndex + 1}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                        </div>
                        <span className="hidden md:col-start-3 md:row-start-3 md:block" />
                      </div>
                    </div>

                    <div className="border-line grid gap-3 rounded-xl border bg-[var(--page)] p-4">
                      <label className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--surface)]">
                        <input
                          className="accent-[var(--accent)]"
                          defaultChecked={panel.isEnabled}
                          name={`panel_enabled_${panel.key}`}
                          type="checkbox"
                        />
                        {t("admin.panels.active")}
                      </label>

                      <label className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-sm font-bold hover:bg-[var(--surface)]">
                        <input
                          className="accent-[var(--accent)]"
                          defaultChecked={panel.showInNavbar}
                          name={`panel_nav_${panel.key}`}
                          type="checkbox"
                        />
                        {t("admin.panels.showInNav")}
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
                  <FormField label={t("admin.settings.mapTitle")}>
                    <input
                      className="input"
                      defaultValue={m?.title ?? ""}
                      name="mapTitle"
                      placeholder="Lokasi Singgah Coffee"
                    />
                  </FormField>
                  <FormField label={t("admin.settings.mapThumbnailUrl")} hint="URL gambar thumbnail peta.">
                    <input
                      className="input"
                      defaultValue={m?.thumbnailUrl ?? ""}
                      name="mapThumbnailUrl"
                      placeholder="https://..."
                      type="url"
                    />
                  </FormField>
                </div>

                <FormField label={t("admin.settings.mapDescription")}>
                  <textarea
                    className="input min-h-20 resize-y"
                    defaultValue={m?.description ?? ""}
                    name="mapDescription"
                    placeholder="Deskripsi singkat tentang lokasi."
                  />
                </FormField>

                <FormField hint="URL iframe embed dari Google Maps. Paste dari Google Maps > Share > Embed." label={t("admin.settings.mapEmbedUrl")}>
                  <input
                    className="input"
                    defaultValue={m?.embedUrl ?? ""}
                    name="mapEmbedUrl"
                    placeholder="https://www.google.com/maps/embed?pb=..."
                    type="url"
                  />
                </FormField>
              </div>
            </section>
          </StaggerItem>

          {/* Submit */}
          <StaggerItem>
            <div className="flex justify-end">
              <Button
                prefix={<Settings2 className="h-4 w-4" />}
                type="submit"
                variant="primary"
              >
                {t("admin.settings.save")}
              </Button>
            </div>
          </StaggerItem>
        </Stagger>
      </form>
    </AdminShell>
  );
}

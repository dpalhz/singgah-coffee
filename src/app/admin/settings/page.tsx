import { Globe, Mail, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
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
  const [s, c, m] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
    db.mapEmbed.findFirst(),
  ]);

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


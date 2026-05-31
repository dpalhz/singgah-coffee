import { Globe, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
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
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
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

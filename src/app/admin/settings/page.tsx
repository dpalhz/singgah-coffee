import { ADMIN_ACCESS_KEYS } from "@/lib/constants/admin-access";
import { Globe, MapPin, MessageCircle, Save, Trash2, UserRoundPlus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n";
import { requirePagePermission } from "@/lib/rbac-page";
import {
  updateAdminContactsSettings,
  updateContactSettings,
  updateMapSettings,
  updateSiteSettings,
} from "./actions";

function SectionHeader({
  icon: Icon,
  saveLabel,
  title,
  description,
}: {
  icon: React.ElementType;
  saveLabel: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-black">{title}</h2>
          <p className="subtle mt-0.5 text-sm">{description}</p>
        </div>
      </div>
      <Button
        aria-label={saveLabel}
        prefix={<Save className="h-4 w-4" />}
        size="icon"
        title={saveLabel}
        type="submit"
        variant="primary"
      />
    </div>
  );
}

export default async function Page() {
  const denied = await requirePagePermission(ADMIN_ACCESS_KEYS.settings.detail);
  if (denied) return denied;
  const [s, c, m, adminContacts] = await Promise.all([
    db.siteSetting.findFirst(),
    db.contactInfo.findFirst(),
    db.mapEmbed.findFirst(),
    db.adminContact.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return (
    <AdminShell title={t("admin.settings.title")}>
      <Stagger className="grid gap-6">
        {/* SEO & Website */}
        <StaggerItem>
          <form action={updateSiteSettings}>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Nama brand, judul SEO, deskripsi meta, dan teks footer."
                icon={Globe}
                saveLabel={t("admin.settings.saveSite")}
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
          </form>
        </StaggerItem>

        {/* Contact */}
        <StaggerItem>
          <form action={updateContactSettings}>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Info kontak, alamat, jam buka, dan link Google Maps."
                icon={MessageCircle}
                saveLabel={t("admin.settings.saveContact")}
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
          </form>
        </StaggerItem>

        {/* Admin Contacts */}
        <StaggerItem>
          <form action={updateAdminContactsSettings}>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description={t("admin.settings.adminContactsDescription")}
                icon={UserRoundPlus}
                saveLabel={t("admin.settings.saveAdminContacts")}
                title={t("admin.settings.adminContactsTitle")}
              />

              <div className="grid gap-5">
                {adminContacts.map((contact) => (
                  <AdminContactFields
                    defaultEmail={contact.email ?? ""}
                    defaultIsActive={contact.isActive}
                    defaultName={contact.name}
                    defaultRole={contact.role}
                    defaultWhatsapp={contact.whatsapp ?? ""}
                    displayOrder={contact.displayOrder}
                    id={contact.id}
                    key={contact.id}
                  />
                ))}

                <AdminContactFields
                  defaultEmail=""
                  defaultIsActive
                  defaultName=""
                  defaultRole=""
                  defaultWhatsapp=""
                  displayOrder={adminContacts.length + 1}
                  id="new"
                  isNew
                />
              </div>
            </section>
          </form>
        </StaggerItem>

        {/* Map Embed */}
        <StaggerItem>
          <form action={updateMapSettings}>
            <section className="card grid gap-6 p-6">
              <SectionHeader
                description="Konfigurasi embed peta yang tampil di halaman lokasi."
                icon={MapPin}
                saveLabel={t("admin.settings.saveMap")}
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
          </form>
        </StaggerItem>
      </Stagger>
    </AdminShell>
  );
}

function AdminContactFields({
  defaultEmail,
  defaultIsActive,
  defaultName,
  defaultRole,
  defaultWhatsapp,
  displayOrder,
  id,
  isNew = false,
}: {
  defaultEmail: string;
  defaultIsActive: boolean;
  defaultName: string;
  defaultRole: string;
  defaultWhatsapp: string;
  displayOrder: number;
  id: string;
  isNew?: boolean;
}) {
  const prefix = `adminContact.${id}`;

  return (
    <div className="grid gap-4 border-t border-[var(--line)] pt-5 first:border-t-0 first:pt-0">
      <input name="adminContactKey" type="hidden" value={id} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-black text-[var(--foreground)]">
          {isNew ? t("admin.settings.adminContactNew") : defaultName}
        </h3>
        <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
          <label className="inline-flex items-center gap-2 text-[var(--muted)]">
            <input
              className="h-4 w-4 accent-[var(--accent)]"
              defaultChecked={defaultIsActive}
              name={`${prefix}.isActive`}
              type="checkbox"
            />
            {t("admin.settings.adminContactActive")}
          </label>
          {!isNew ? (
            <label className="inline-flex items-center gap-2 text-[var(--danger-ink)]">
              <input
                className="h-4 w-4 accent-[var(--danger-ink)]"
                name={`${prefix}.delete`}
                type="checkbox"
              />
              <Trash2 className="h-4 w-4" />
              {t("admin.settings.adminContactDelete")}
            </label>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field htmlFor={`${prefix}.name`} label={t("admin.settings.adminContactName")}>
          <Input
            defaultValue={defaultName}
            id={`${prefix}.name`}
            name={`${prefix}.name`}
            placeholder="Singgah Admin"
          />
        </Field>
        <Field htmlFor={`${prefix}.role`} label={t("admin.settings.adminContactRole")}>
          <Input
            defaultValue={defaultRole}
            id={`${prefix}.role`}
            name={`${prefix}.role`}
            placeholder="Reservasi"
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem]">
        <Field htmlFor={`${prefix}.whatsapp`} label={t("admin.settings.adminContactWhatsapp")}>
          <Input
            defaultValue={defaultWhatsapp}
            id={`${prefix}.whatsapp`}
            name={`${prefix}.whatsapp`}
            placeholder="6281234567890"
          />
        </Field>
        <Field htmlFor={`${prefix}.email`} label={t("admin.settings.adminContactEmail")}>
          <Input
            defaultValue={defaultEmail}
            id={`${prefix}.email`}
            name={`${prefix}.email`}
            placeholder="admin@singgah.coffee"
            type="email"
          />
        </Field>
        <Field htmlFor={`${prefix}.displayOrder`} label={t("admin.settings.adminContactOrder")}>
          <Input
            defaultValue={displayOrder}
            id={`${prefix}.displayOrder`}
            min={0}
            name={`${prefix}.displayOrder`}
            type="number"
          />
        </Field>
      </div>
    </div>
  );
}

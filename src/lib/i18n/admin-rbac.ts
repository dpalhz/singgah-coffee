export const adminRbacTranslations = {
  "nav.adminAccess": "Manajemen Pengguna",
  "admin.rbac.title": "Manajemen Pengguna",
  "admin.rbac.nav.summary": "Ringkasan",
  "admin.rbac.nav.roles": "Role",
  "admin.rbac.nav.permissions": "Hak Akses",
  "admin.rbac.nav.modules": "Modul",
  "admin.rbac.nav.userAssignments": "Akun Admin",
  "admin.rbac.nav.auditLogs": "Log Audit",
  "admin.rbac.common.role": "role",
  "admin.rbac.common.module": "modul",
  "admin.rbac.common.permission": "hak akses",
  "admin.rbac.common.effectiveAccess": "akses efektif",
  "admin.rbac.common.override": "Akses Khusus",
  "admin.rbac.common.user": "akun",
  "admin.rbac.common.system": "Sistem",
  "admin.rbac.common.none": "-",
  "admin.rbac.common.noModule": "Tanpa modul",
  "admin.rbac.common.allModules": "Semua modul",
  "admin.rbac.common.allTargets": "Semua target",
  "admin.rbac.common.search": "Cari",
  "admin.rbac.common.filter": "Filter",
  "admin.rbac.common.save": "Simpan",
  "admin.rbac.common.delete": "Hapus",
  "admin.rbac.common.detail": "Lihat detail",
  "admin.rbac.common.description": "Deskripsi",
  "admin.rbac.common.accessKey": "Access Key",
  "admin.rbac.common.updatedAt": "Diperbarui",
  "admin.rbac.common.name": "Nama",
  "admin.rbac.common.action": "Aksi",
  "admin.rbac.common.target": "Target",
  "admin.rbac.common.actor": "Aktor",
  "admin.rbac.common.email": "Email",
  "admin.rbac.common.time": "Waktu",
  "admin.rbac.common.previous": "Sebelumnya",
  "admin.rbac.common.newValue": "Baru",
  "admin.rbac.common.viewJson": "Lihat JSON",
  "admin.rbac.common.selectedVisible": "Pilih yang tampil",
  "admin.rbac.common.clearVisible": "Hapus pilihan tampil",
  "admin.rbac.common.searchList": "Cari nama, key, atau deskripsi",
  "admin.rbac.common.searchAria": "Cari",
  "admin.rbac.common.emptyData": "Belum ada data.",
  "admin.rbac.common.selectedSummary": "{selected} dipilih · {shown} ditampilkan",
  "admin.rbac.common.countRole": "{count} role",
  "admin.rbac.common.countModule": "{count} modul",
  "admin.rbac.common.countPermission": "{count} hak akses",
  "admin.rbac.common.countEffectiveAccess": "{count} akses efektif",
  "admin.rbac.common.countOverride": "{count} akses khusus",
  "admin.rbac.common.countUser": "{count} akun",
  "admin.rbac.common.closeModal": "Tutup modal",
  "admin.rbac.common.paginationSummary": "Menampilkan {from}-{to} dari {total} data",
  "admin.rbac.common.previousPage": "Halaman sebelumnya",
  "admin.rbac.common.nextPage": "Halaman berikutnya",
  "admin.rbac.dashboard.metric.roles": "Role",
  "admin.rbac.dashboard.metric.permissions": "Hak Akses",
  "admin.rbac.dashboard.metric.modules": "Modul",
  "admin.rbac.dashboard.metric.adminUsers": "Akun Admin",
  "admin.rbac.dashboard.metric.auditLogs": "Log Audit",
  "admin.rbac.dashboard.roleCoverage.title": "Cakupan Role",
  "admin.rbac.dashboard.roleCoverage.description":
    "Jumlah modul, akses khusus, dan user di setiap role.",
  "admin.rbac.dashboard.roleCoverage.manage": "Kelola role",
  "admin.rbac.dashboard.audit.title": "Audit Manajemen Pengguna Terbaru",
  "admin.rbac.dashboard.audit.description":
    "Perubahan terbaru pada role, modul, hak akses, dan penugasan.",
  "admin.rbac.dashboard.audit.viewLogs": "Lihat log",
  "admin.rbac.dashboard.emptyRoles": "Belum ada role.",
  "admin.rbac.dashboard.emptyLogs": "Belum ada log audit.",
  "admin.rbac.roles.title": "Role Pengguna Admin",
  "admin.rbac.roles.listTitle": "Daftar Role",
  "admin.rbac.roles.listDescription":
    "Role mewarisi hak akses dari modul dan bisa disesuaikan per role.",
  "admin.rbac.roles.createTitle": "Buat Role",
  "admin.rbac.roles.createDescription":
    "Role mewarisi hak akses dari modul dan bisa diberi penyesuaian.",
  "admin.rbac.roles.createTrigger": "Buat role",
  "admin.rbac.roles.save": "Simpan role",
  "admin.rbac.roles.name": "Nama role",
  "admin.rbac.roles.namePlaceholder": "Event Admin",
  "admin.rbac.roles.descriptionPlaceholder": "Tanggung jawab utama role ini",
  "admin.rbac.roles.searchPlaceholder": "Cari role",
  "admin.rbac.roles.empty": "Role tidak ditemukan.",
  "admin.rbac.roles.back": "Kembali ke role",
  "admin.rbac.roles.detailTitle": "Detail Role",
  "admin.rbac.roles.detailDescription": "Ubah nama atau deskripsi role operasional ini.",
  "admin.rbac.roles.assignedModulesTitle": "Modul Terpasang",
  "admin.rbac.roles.assignedModulesDescription":
    "Pilih modul agar role mewarisi semua hak akses di modul tersebut.",
  "admin.rbac.roles.overrideTitle": "Penyesuaian Hak Akses",
  "admin.rbac.roles.overrideDescription":
    "Tambahkan akses di luar modul atau hapus akses bawaan khusus untuk role ini.",
  "admin.rbac.roles.addedPermissions": "Hak Akses Tambahan",
  "admin.rbac.roles.removedPermissions": "Hak Akses yang Dihapus",
  "admin.rbac.roles.saveOverrides": "Simpan penyesuaian hak akses",
  "admin.rbac.roles.inheritedPermissions": "Hak Akses Bawaan",
  "admin.rbac.roles.effectivePermissions": "Hak Akses Efektif",
  "admin.rbac.roles.installedUsers": "Akun Terpasang",
  "admin.rbac.roles.installedUsersDescription":
    "Satu akun bisa punya beberapa role; akses efektif adalah gabungan dari semua role.",
  "admin.rbac.roles.accountType": "Tipe Akun",
  "admin.rbac.roles.emptyInherited": "Belum ada akses bawaan.",
  "admin.rbac.roles.emptyAdded": "Belum ada akses tambahan.",
  "admin.rbac.roles.emptyRemoved": "Belum ada akses bawaan yang dihapus.",
  "admin.rbac.roles.emptyEffective": "Belum ada akses efektif.",
  "admin.rbac.roles.emptyRemovedPicker": "Pilih modul dulu untuk menghapus akses bawaan.",
  "admin.rbac.roles.emptyUsers": "Belum ada akun yang memakai role ini.",
  "admin.rbac.roles.badgeInherited": "Bawaan",
  "admin.rbac.roles.badgeRemoved": "Dihapus",
  "admin.rbac.roles.badgeEffective": "Efektif",
  "admin.rbac.roles.badgeAdded": "Tambahan",
  "admin.rbac.permissions.title": "Hak Akses Pengguna Admin",
  "admin.rbac.permissions.listTitle": "Daftar Hak Akses",
  "admin.rbac.permissions.listDescription":
    "Kelola access key eksplisit dan hubungkan ke modul sebagai bundle.",
  "admin.rbac.permissions.createTitle": "Buat Hak Akses",
  "admin.rbac.permissions.createDescription":
    "Gunakan access key yang jelas, contoh: admin.event.edit.",
  "admin.rbac.permissions.createTrigger": "Buat hak akses",
  "admin.rbac.permissions.save": "Simpan hak akses",
  "admin.rbac.permissions.namePlaceholder": "Edit Event",
  "admin.rbac.permissions.keyHint":
    "Format: admin.modul.aksi. Hindari key umum seperti crud atau manage.",
  "admin.rbac.permissions.keyPlaceholder": "admin.event.edit",
  "admin.rbac.permissions.descriptionPlaceholder": "Mengizinkan user mengubah informasi event",
  "admin.rbac.permissions.module": "Modul",
  "admin.rbac.permissions.searchPlaceholder": "Cari hak akses",
  "admin.rbac.permissions.empty": "Hak akses tidak ditemukan.",
  "admin.rbac.permissions.idLabel": "ID: {id}",
  "admin.rbac.modules.title": "Modul Manajemen Pengguna",
  "admin.rbac.modules.listTitle": "Daftar Modul",
  "admin.rbac.modules.listDescription": "Modul adalah kumpulan hak akses yang bisa dipakai ulang.",
  "admin.rbac.modules.createTitle": "Buat Modul",
  "admin.rbac.modules.createDescription": "Buat bundle hak akses yang bisa dipasang ke role.",
  "admin.rbac.modules.createTrigger": "Buat modul",
  "admin.rbac.modules.save": "Simpan modul",
  "admin.rbac.modules.name": "Nama modul",
  "admin.rbac.modules.namePlaceholder": "Manajemen Event",
  "admin.rbac.modules.key": "Key modul",
  "admin.rbac.modules.keyHint": "Identifier stabil. Jika kosong, otomatis dibuat dari nama.",
  "admin.rbac.modules.keyPlaceholder": "events",
  "admin.rbac.modules.descriptionPlaceholder": "Area yang diatur modul ini",
  "admin.rbac.modules.searchPlaceholder": "Cari modul",
  "admin.rbac.modules.empty": "Modul tidak ditemukan.",
  "admin.rbac.modules.back": "Kembali ke modul",
  "admin.rbac.modules.detailTitle": "Detail Modul",
  "admin.rbac.modules.detailDescription":
    "Jaga key tetap stabil untuk dokumentasi dan integrasi teknis.",
  "admin.rbac.modules.permissionsTitle": "Hak Akses Modul",
  "admin.rbac.modules.permissionsDescription": "Tambah atau hapus access key di bundle modul ini.",
  "admin.rbac.modules.currentAccessKeys": "Access Key Saat Ini",
  "admin.rbac.modules.currentAccessKeysDescription":
    "Setiap role yang memakai modul ini akan mewarisi access key berikut.",
  "admin.rbac.modules.rolesUsingTitle": "Role yang Memakai Modul Ini",
  "admin.rbac.modules.rolesUsingDescription":
    "Role berikut mewarisi bundle hak akses dari modul ini.",
  "admin.rbac.modules.emptyPermissionBadge": "Belum masuk modul",
  "admin.rbac.modules.emptyCurrentPermissions": "Belum ada hak akses di modul ini.",
  "admin.rbac.modules.emptyRolesUsing": "Belum ada role yang memakai modul ini.",
  "admin.rbac.userAssignments.title": "Akun Admin",
  "admin.rbac.userAssignments.heading": "Atur Role Akun Admin",
  "admin.rbac.userAssignments.description":
    "Satu akun bisa punya beberapa role. Hak akses efektif adalah gabungan dari semua role.",
  "admin.rbac.userAssignments.createTitle": "Buat Akun Admin",
  "admin.rbac.userAssignments.createDescription":
    "Super Admin dapat membuat akun admin biasa, lalu langsung memasang role awal.",
  "admin.rbac.userAssignments.createTrigger": "Buat akun admin",
  "admin.rbac.userAssignments.name": "Nama akun",
  "admin.rbac.userAssignments.namePlaceholder": "Admin Operasional",
  "admin.rbac.userAssignments.emailPlaceholder": "admin@example.com",
  "admin.rbac.userAssignments.password": "Password",
  "admin.rbac.userAssignments.confirmPassword": "Konfirmasi password",
  "admin.rbac.userAssignments.passwordHint": "Minimal 8 karakter.",
  "admin.rbac.userAssignments.initialRoles": "Role awal",
  "admin.rbac.userAssignments.activeByDefault": "Akun aktif",
  "admin.rbac.userAssignments.superAdminCreateHint":
    "Akun yang dibuat dari UI selalu bertipe ADMIN. Akun Super Admin tetap hanya dibuat langsung dari database atau seed.",
  "admin.rbac.userAssignments.saveUser": "Simpan akun admin",
  "admin.rbac.userAssignments.searchPlaceholder": "Cari akun",
  "admin.rbac.userAssignments.inactive": "Tidak aktif",
  "admin.rbac.userAssignments.superAdminHint":
    "Super Admin melewati semua pengecekan akses dan tidak bisa dibuat dari UI.",
  "admin.rbac.userAssignments.assignedRoles": "Role Terpasang",
  "admin.rbac.userAssignments.effectivePermissions": "Hak Akses Efektif",
  "admin.rbac.userAssignments.emptyRoles": "Buat role terlebih dahulu sebelum mengatur akun.",
  "admin.rbac.userAssignments.emptyEffective": "Belum ada hak akses efektif.",
  "admin.rbac.userAssignments.emptyUsers": "Akun tidak ditemukan.",
  "admin.rbac.audit.title": "Log Audit Manajemen Pengguna",
  "admin.rbac.audit.historyTitle": "Riwayat Audit",
  "admin.rbac.audit.historyDescription":
    "Perubahan akses admin dicatat lengkap dengan aktor, target, nilai sebelum, dan nilai baru.",
  "admin.rbac.audit.searchPlaceholder": "Cari aksi, aktor, atau target",
  "admin.rbac.audit.empty": "Log audit tidak ditemukan.",
  "admin.rbac.audit.clearOld": "Bersihkan log lama",
  "admin.rbac.toast.roleCreated": "Role berhasil dibuat",
  "admin.rbac.toast.roleSaved": "Role berhasil disimpan",
  "admin.rbac.toast.roleDeleted": "Role berhasil dihapus",
  "admin.rbac.toast.roleModulesSaved": "Modul role berhasil disimpan",
  "admin.rbac.toast.rolePermissionsSaved": "Hak akses role berhasil disimpan",
  "admin.rbac.toast.moduleCreated": "Modul berhasil dibuat",
  "admin.rbac.toast.moduleSaved": "Modul berhasil disimpan",
  "admin.rbac.toast.modulePermissionsSaved": "Hak akses modul berhasil disimpan",
  "admin.rbac.toast.moduleDeleted": "Modul berhasil dihapus",
  "admin.rbac.toast.permissionCreated": "Hak akses berhasil dibuat",
  "admin.rbac.toast.permissionSaved": "Hak akses berhasil disimpan",
  "admin.rbac.toast.permissionDeleted": "Hak akses berhasil dihapus",
  "admin.rbac.toast.adminUserCreated": "Akun admin berhasil dibuat",
  "admin.rbac.toast.userRolesSaved": "Role akun berhasil disimpan",
  "admin.rbac.toast.auditPruned": "Log audit lama berhasil dibersihkan",
  "admin.rbac.error.roleNameRequired": "Nama role wajib diisi",
  "admin.rbac.error.moduleNameRequired": "Nama modul wajib diisi",
  "admin.rbac.error.moduleKeyRequired": "Key modul wajib diisi",
  "admin.rbac.error.permissionNameRequired": "Nama hak akses wajib diisi",
  "admin.rbac.error.accessKeyRequired": "Access key wajib diisi",
  "admin.rbac.error.accessKeyFormat": "Access key harus mengikuti format admin.fitur.aksi",
  "admin.rbac.error.accessKeySpecific":
    "Access key harus spesifik; hindari segmen crud atau manage",
  "admin.rbac.error.superAdminOnly": "Aksi ini hanya bisa dilakukan Super Admin",
  "admin.rbac.error.adminUserNameRequired": "Nama akun wajib diisi",
  "admin.rbac.error.adminUserEmailRequired": "Email akun wajib diisi",
  "admin.rbac.error.adminUserEmailInvalid": "Format email tidak valid",
  "admin.rbac.error.adminUserEmailExists": "Email akun admin sudah digunakan",
  "admin.rbac.error.adminUserPasswordRequired": "Password wajib diisi",
  "admin.rbac.error.adminUserConfirmPasswordRequired": "Konfirmasi password wajib diisi",
  "admin.rbac.error.adminUserPasswordLength": "Password minimal 8 karakter",
  "admin.rbac.error.adminUserPasswordMismatch": "Konfirmasi password tidak sama",
  "admin.rbac.guide.label": "Manajemen Pengguna",
  "admin.rbac.guide.content": `# Manajemen Pengguna (Role & Hak Akses)

Akses admin digunakan untuk mengatur siapa boleh membuka halaman admin dan menjalankan aksi tertentu. Sistem ini memakai **role**, **hak akses**, dan **modul**.

## Konsep Utama

| Istilah | Fungsi |
|---------|--------|
| Super Admin | Akun tertinggi. Tidak dibuat dari UI dan otomatis melewati semua pengecekan akses. |
| Role | Kelompok akses untuk akun admin, misalnya Event Admin atau Customer Support. |
| Hak Akses | Access key spesifik seperti \`admin.event.edit\` atau \`admin.reservation.delete\`. |
| Modul | Bundle hak akses yang bisa dipasang ke role. |
| Penyesuaian Hak Akses | Perubahan akses di level role setelah role mendapat modul. |
| Akses Efektif | Hak akses final yang benar-benar dimiliki role atau user. |

## Alur Role, Modul, dan Hak Akses

\`\`\`mermaid
flowchart TD
  USER[Akun Admin]
  ROLE[Role]
  MODULE[Modul]
  MODULE_PERMISSION[Hak Akses Modul]
  ADDED[Hak Akses Tambahan]
  REMOVED[Hak Akses yang Dihapus]
  EFFECTIVE[Hak Akses Efektif]
  CHECK[Middleware Cek Access Key]
  ALLOW[Request Diizinkan]
  DENY[403 Forbidden]

  USER --> ROLE
  ROLE --> MODULE
  MODULE --> MODULE_PERMISSION
  ROLE --> ADDED
  ROLE --> REMOVED
  MODULE_PERMISSION --> EFFECTIVE
  ADDED --> EFFECTIVE
  REMOVED -. mengurangi .-> EFFECTIVE
  EFFECTIVE --> CHECK
  CHECK --> ALLOW
  CHECK --> DENY
\`\`\`

## Definisi Hak Akses di Detail Role

Di detail role ada empat kelompok hak akses. Ini penting karena role bisa mendapat akses dari modul, lalu tetap bisa disesuaikan.

| Kelompok | Sumber | Fungsi | Contoh |
|----------|--------|--------|--------|
| Hak Akses Bawaan | Modul yang dipasang ke role | Akses otomatis dari semua modul role | Role Event Admin dipasang ke modul Manajemen Event, maka mendapat \`admin.event.list\`, \`admin.event.detail\`, \`admin.event.create\`, \`admin.event.edit\`, \`admin.event.delete\`. |
| Hak Akses Tambahan | Penyesuaian langsung di role | Menambah akses spesifik di luar modul role | Event Admin juga perlu melihat reservasi, maka tambahkan \`admin.reservation.list\`. |
| Hak Akses yang Dihapus | Penyesuaian langsung di role | Menghapus akses tertentu yang diwarisi dari modul | Event Admin tidak boleh hapus event, maka hapus \`admin.event.delete\`. |
| Hak Akses Efektif | Hasil akhir sistem | Akses final yang dipakai middleware untuk mengizinkan atau menolak request | Semua akses bawaan + tambahan - yang dihapus. |

Rumusnya:

\`\`\`
Hak Akses Efektif = Hak Akses Bawaan + Hak Akses Tambahan - Hak Akses yang Dihapus
\`\`\`

Untuk user yang punya lebih dari satu role:

\`\`\`
Hak Akses Efektif User = gabungan Hak Akses Efektif dari semua role user
\`\`\`

Super Admin tidak mengikuti rumus di atas karena Super Admin melewati semua pengecekan akses.

## Kapan Pakai Modul, Tambahan, dan Dihapus

Gunakan aturan ini supaya konfigurasi tetap rapi ketika jumlah modul dan hak akses makin banyak.

| Kebutuhan | Pakai Apa | Alasan |
|-----------|-----------|--------|
| Role butuh seluruh akses untuk satu area kerja | Pasang **Modul** | Modul adalah bundle reusable, jadi lebih mudah dikelola daripada memilih permission satu per satu. |
| Role hanya butuh satu atau dua akses lintas modul | Pakai **Hak Akses Tambahan** | Tidak perlu memasang modul besar kalau hanya butuh akses kecil. |
| Role butuh hampir semua akses dari modul, kecuali beberapa aksi sensitif | Pakai **Hak Akses yang Dihapus** | Tetap bisa memakai bundle modul, tapi aksi seperti delete atau publish bisa dicabut. |
| Ingin tahu akses final role sebelum diberikan ke user | Baca **Hak Akses Efektif** | Ini hasil akhir yang dipakai sistem untuk authorize request. |

Contoh keputusan:

- **Event Admin**: pasang modul Manajemen Event, lalu hapus \`admin.event.delete\` kalau tidak boleh menghapus event.
- **Customer Support**: pasang modul Reservasi, lalu tambahkan \`admin.event.list\` kalau perlu melihat daftar event untuk menjawab customer.
- **Finance Admin**: pasang modul Finance, lalu jangan pasang modul Event kalau tidak ada kebutuhan operasional event.

## Urutan Konfigurasi yang Disarankan

1. Buat **Hak Akses** terlebih dahulu untuk setiap action yang perlu dikontrol.
2. Kelompokkan hak akses ke dalam **Modul** sesuai area fitur.
3. Buat **Role** berdasarkan tanggung jawab kerja.
4. Pasang **Modul** ke role.
5. Cek **Hak Akses Bawaan** untuk memastikan warisan dari modul sudah benar.
6. Tambahkan akses kecil lewat **Hak Akses Tambahan** jika role perlu akses lintas modul.
7. Cabut akses sensitif lewat **Hak Akses yang Dihapus** jika role tidak boleh menjalankan action tertentu.
8. Validasi final di **Hak Akses Efektif**.
9. Assign role ke user.

## Struktur Access Key

Gunakan key yang jelas dan berbasis aksi.

Contoh yang benar:

\`\`\`
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.event.delete
\`\`\`

Hindari key umum:

\`\`\`
admin.event.crud
admin.event.manage
\`\`\`

## Cara Membuat Role

1. Buka **Admin → Manajemen Pengguna → Role**.
2. Isi **Nama role** dan **Deskripsi**.
3. Klik **Buat role**.
4. Masuk ke detail role.
5. Pilih modul yang ingin dipasang.
6. Simpan modul.

## Cara Mengatur Modul

1. Buka **Admin → Manajemen Pengguna → Modul**.
2. Buat modul baru atau buka detail modul yang sudah ada.
3. Pilih hak akses yang termasuk ke dalam modul tersebut.
4. Klik **Simpan hak akses**.

Contoh:

| Modul | Hak Akses |
|-------|-----------|
| Manajemen Event | admin.event.list, admin.event.detail, admin.event.create, admin.event.edit, admin.event.delete |
| Manajemen Reservasi | admin.reservation.list, admin.reservation.detail, admin.reservation.edit, admin.reservation.delete |

## Cara Mengatur Hak Akses

1. Buka **Admin → Manajemen Pengguna → Hak Akses**.
2. Isi nama, access key, dan deskripsi.
3. Pilih modul terkait jika hak akses ini masuk ke bundle tertentu.
4. Klik **Buat hak akses** atau **Simpan** pada data yang diedit.

## Penyesuaian Hak Akses

Penyesuaian dipakai ketika role mewarisi akses dari modul, tetapi butuh pengecualian.

Contoh:

Role **Event Admin** memakai modul **Manajemen Event**, sehingga otomatis mendapat:

\`\`\`
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.event.delete
\`\`\`

Jika Event Admin tidak boleh menghapus event:

1. Buka detail role **Event Admin**.
2. Lihat bagian **Hak Akses Bawaan** untuk memastikan \`admin.event.delete\` memang datang dari modul.
3. Pada bagian **Hak Akses yang Dihapus**, pilih \`admin.event.delete\`.
4. Klik **Simpan penyesuaian hak akses**.

Hasil akhirnya:

\`\`\`
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
\`\`\`

Contoh lain, Event Admin perlu melihat daftar reservasi tetapi tidak perlu seluruh modul reservasi:

1. Buka detail role **Event Admin**.
2. Pada bagian **Hak Akses Tambahan**, pilih \`admin.reservation.list\`.
3. Klik **Simpan penyesuaian hak akses**.

Hasil akhirnya:

\`\`\`
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.reservation.list
\`\`\`

## Cara Membaca Akses Efektif

Gunakan bagian **Hak Akses Efektif** di detail role sebagai sumber kebenaran sebelum memberikan role ke user.

Checklist:

- Kalau akses muncul di **Hak Akses Bawaan**, akses itu berasal dari modul.
- Kalau akses muncul di **Hak Akses Tambahan**, akses itu ditambahkan manual ke role.
- Kalau akses muncul di **Hak Akses yang Dihapus**, akses itu tidak akan masuk ke final walaupun diwarisi dari modul.
- Kalau akses tidak muncul di **Hak Akses Efektif**, user dengan role tersebut tidak bisa menjalankan action terkait.

Contoh mapping middleware:

| Request Admin | Access Key yang Dicek | Harus Ada di Hak Akses Efektif |
|---------------|------------------------|--------------------------------|
| Buka daftar event | \`admin.event.list\` | Ya |
| Edit event | \`admin.event.edit\` | Ya |
| Hapus event | \`admin.event.delete\` | Ya |
| Buka daftar reservasi | \`admin.reservation.list\` | Ya |

## Cara Assign Role ke User

1. Buka **Admin → Manajemen Pengguna → Akun Admin**.
2. Cari akun admin.
3. Pilih satu atau beberapa role.
4. Klik **Simpan role**.

## Cara Membuat Akun Admin

Fitur ini hanya tersedia untuk Super Admin.

1. Buka **Admin → Manajemen Pengguna → Akun Admin**.
2. Klik **Buat akun admin**.
3. Isi nama, email, password, dan konfirmasi password.
4. Pilih role awal jika user langsung perlu akses tertentu.
5. Pastikan status **Akun aktif** sesuai kebutuhan.
6. Klik **Simpan akun admin**.

Akun yang dibuat dari UI selalu bertipe **ADMIN**. Akun **Super Admin** tetap hanya dibuat langsung dari database atau seed.

Catatan:

- Satu user bisa punya beberapa role.
- Hak akses efektif user adalah gabungan dari semua role yang dipasang.
- Super Admin tetap bisa mengakses semuanya walaupun tidak punya role.

## Log Audit

Setiap perubahan akses admin dicatat di **Admin → Manajemen Pengguna → Log Audit**.

Yang dicatat:

- Role dibuat, diubah, atau dihapus.
- Hak akses dibuat, diubah, atau dihapus.
- Modul dibuat, diubah, atau dihapus.
- Modul dipasang ke role.
- Penyesuaian hak akses role diubah.
- Akun admin dibuat oleh Super Admin.
- Role user diubah.

## Catatan Penting

- Super Admin tidak boleh dibuat dari UI. Akun ini hanya dibuat langsung dari database atau seed.
- Super Admin boleh membuat akun admin biasa dari UI.
- Jangan pakai access key generik seperti \`crud\` atau \`manage\`.
- Untuk fitur baru, buat access key terlebih dahulu, masukkan ke modul, lalu assign modul ke role.
- Setelah assign modul ke role, tetap cek **Hak Akses Efektif** di detail role untuk memastikan hasil akhirnya benar.`,
} as const;

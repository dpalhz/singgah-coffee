"use client";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";

function getMissingPermission(message: string) {
  const prefix = "Missing permission: ";
  if (!message.startsWith(prefix)) return null;
  return message.slice(prefix.length);
}

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  const missingPermission = getMissingPermission(error.message);
  const isForbidden = error.name === "ForbiddenError" || Boolean(missingPermission);

  if (!isForbidden) {
    return (
      <AdminShell title="Terjadi kesalahan">
        <div className="card grid max-w-2xl gap-4 p-6">
          <p className="text-lg font-black">Halaman admin gagal dimuat.</p>
          <p className="subtle text-sm font-semibold">{error.message}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={reset} variant="primary">
              Coba lagi
            </Button>
            <Button href="/admin/dashboard" variant="secondary">
              Kembali ke dashboard
            </Button>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Akses ditolak">
      <div className="card grid max-w-2xl gap-4 p-6">
        <p className="text-lg font-black">Akun ini belum punya akses ke halaman ini.</p>
        {missingPermission ? (
          <p className="subtle text-sm font-semibold">
            Permission yang dibutuhkan:{" "}
            <code className="rounded bg-[var(--surface)] px-1.5 py-0.5">{missingPermission}</code>
          </p>
        ) : null}
        <div>
          <Button href="/admin/dashboard" variant="secondary">
            Kembali ke dashboard
          </Button>
        </div>
      </div>
    </AdminShell>
  );
}

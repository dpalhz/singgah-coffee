import { LockKeyhole } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/Button";

export function AdminAccessDenied({ accessKey }: { accessKey: string }) {
  return (
    <AdminShell title="Akses ditolak">
      <div className="card grid max-w-2xl gap-4 p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface)]">
          <LockKeyhole className="h-5 w-5 text-[var(--muted)]" />
        </span>
        <div className="grid gap-2">
          <p className="text-lg font-black">Akun ini belum punya akses ke halaman ini.</p>
          <p className="subtle text-sm font-semibold">
            Permission yang dibutuhkan:{" "}
            <code className="rounded bg-[var(--surface)] px-1.5 py-0.5">{accessKey}</code>
          </p>
        </div>
        <div>
          <Button href="/admin/login" variant="secondary">
            Ganti akun
          </Button>
        </div>
      </div>
    </AdminShell>
  );
}

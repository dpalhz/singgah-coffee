import Link from "next/link";
import { t } from "@/lib/i18n";
import { Reveal } from "@/components/motion/Motion";
import { AdminNav } from "./AdminNav";

export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="admin-shell lg:pl-72">
      <AdminNav />
      <main className="p-5 md:p-8">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-black">{title}</h1>
          <Link href="/" className="btn-secondary text-sm">
            {t("nav.viewWebsite")}
          </Link>
        </Reveal>
        <Reveal delay={0.08}>{children}</Reveal>
      </main>
    </div>
  );
}

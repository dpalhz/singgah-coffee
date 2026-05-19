"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Reveal } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });

      if (result?.error) {
        setError(true);
        return;
      }

      router.push("/admin/dashboard");
    });
  }

  return (
    <main className="bg-page grid min-h-screen place-items-center p-5">
      <Reveal className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="card w-full p-8">
          <p className="text-accent text-sm font-black tracking-[0.22em] uppercase">
            {t("admin.login.eyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-black">{t("admin.login.title")}</h1>
          <div className="mt-8 grid gap-4">
            <input
              className="input"
              name="email"
              type="email"
              placeholder={t("admin.login.email")}
              defaultValue="admin@singgahcoffee.test"
            />
            <input
              className="input"
              name="password"
              type="password"
              placeholder={t("admin.login.password")}
              defaultValue="Password@123"
            />
            {error && <p className="text-accent text-sm font-bold">{t("admin.login.error")}</p>}
            <Button disabled={isPending} fullWidth type="submit" variant="primary">
              {isPending ? t("admin.login.loading") : t("admin.login.title")}
            </Button>
          </div>
        </form>
      </Reveal>
    </main>
  );
}

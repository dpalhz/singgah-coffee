"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Reveal } from "@/components/motion/Motion";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

function getPostLoginRedirectPath() {
  const fallback = "/admin/dashboard";
  const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");

  if (!callbackUrl) return fallback;

  try {
    const url = new URL(callbackUrl, window.location.origin);
    const isInternalAdminPath =
      url.origin === window.location.origin &&
      url.pathname.startsWith("/admin") &&
      !url.pathname.startsWith("/admin/login");

    return isInternalAdminPath ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}

export default function LoginPage() {
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      setError(false);

      const result = await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });

      if (result?.error) {
        setError(true);
        return;
      }

      window.location.assign(getPostLoginRedirectPath());
    });
  }

  return (
    <main className="bg-page grid min-h-screen place-items-center p-5">
      <div className="fixed top-5 right-5 z-10">
        <ThemeToggle />
      </div>
      <Reveal className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="card w-full p-8">
          <p className="text-accent text-sm font-black tracking-[0.22em] uppercase">
            {t("admin.login.eyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-black">{t("admin.login.title")}</h1>
          <div className="mt-8 grid gap-4">
            <Field htmlFor="email" label={t("admin.login.email")}>
              <Input id="email" name="email" placeholder={t("admin.login.email")} type="email" />
            </Field>
            <Field htmlFor="password" label={t("admin.login.password")}>
              <Input
                id="password"
                name="password"
                placeholder={t("admin.login.password")}
                type="password"
              />
            </Field>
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

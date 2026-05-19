"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type ToastType = "success" | "error" | "info";

type Toast = {
  id: string;
  message: string;
  type: ToastType;
};

export const TOAST_EVENT = "singgah:toast";
const TOAST_DURATION_MS = 3000;

function getIcon(type: ToastType) {
  if (type === "success") return CheckCircle2;
  if (type === "error") return XCircle;
  return Info;
}

export function Toaster() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const queryToast = searchParams.get("toast");
  const queryToastType = searchParams.get("toastType");

  const toastFromQuery = useMemo(() => {
    if (!queryToast) return null;
    const type: ToastType = queryToastType === "error" || queryToastType === "info" ? queryToastType : "success";
    return { message: queryToast, type };
  }, [queryToast, queryToastType]);

  useEffect(() => {
    const addToast = (message: string, type: ToastType = "success") => {
      const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`;
      setToasts((current) => [...current, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, TOAST_DURATION_MS);
    };

    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string; type?: ToastType }>).detail;
      if (!detail?.message) return;
      addToast(detail.message, detail.type);
    };

    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  useEffect(() => {
    if (!toastFromQuery) return;

    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`;
    const addTimer = window.setTimeout(() => {
      setToasts((current) => [...current, { id, ...toastFromQuery }]);
    }, 0);
    const removeTimer = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, TOAST_DURATION_MS);

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("toast");
    nextParams.delete("toastType");
    const queryString = nextParams.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });

    return () => {
      window.clearTimeout(addTimer);
      window.clearTimeout(removeTimer);
    };
  }, [pathname, router, searchParams, toastFromQuery]);

  if (!toasts.length) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 grid w-[min(24rem,calc(100vw-2rem))] gap-3">
      {toasts.map((toast) => {
        const Icon = getIcon(toast.type);

        return (
          <div
            className="toast-surface flex items-start gap-3 rounded-xl border p-4 shadow-[0_18px_48px_var(--shadow)]"
            data-type={toast.type}
            key={toast.id}
            role="status"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="min-w-0 flex-1 text-sm font-semibold leading-6">{toast.message}</p>
            <button
              aria-label="Tutup notifikasi"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-current hover:bg-black/5"
              onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

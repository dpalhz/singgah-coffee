"use client";

import { useRouter } from "next/navigation";
import clsx from "clsx";

type ClickableRowProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export function ClickableRow({ href, children, className }: ClickableRowProps) {
  const router = useRouter();

  return (
    <tr
      className={clsx(
        "cursor-pointer transition-colors hover:bg-[color-mix(in_srgb,var(--surface)_52%,transparent)]",
        className,
      )}
      onClick={(e) => {
        // Don't navigate if clicking on interactive elements
        const target = e.target as HTMLElement;
        if (
          target.closest("button") ||
          target.closest("a") ||
          target.closest("input") ||
          target.closest("form") ||
          target.closest("[data-no-navigate]")
        ) {
          return;
        }
        router.push(href);
      }}
    >
      {children}
    </tr>
  );
}

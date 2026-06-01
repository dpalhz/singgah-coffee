import clsx from "clsx";

type BadgeVariant =
  | "success"
  | "warning"
  | "info"
  | "danger"
  | "neutral"
  | "accent"
  | "purple";

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-[color-mix(in_srgb,var(--success)_14%,var(--card))] text-[var(--success-ink)]",
  warning: "bg-[color-mix(in_srgb,#f59e0b_18%,var(--card))] text-[color-mix(in_srgb,#f59e0b_80%,var(--foreground))]",
  info: "bg-[color-mix(in_srgb,#0ea5e9_16%,var(--card))] text-[color-mix(in_srgb,#0ea5e9_80%,var(--foreground))]",
  danger: "bg-[color-mix(in_srgb,var(--danger)_14%,var(--card))] text-[var(--danger-ink)]",
  neutral: "bg-[color-mix(in_srgb,var(--muted)_14%,var(--card))] text-[var(--muted)]",
  accent:
    "bg-[color-mix(in_srgb,var(--accent)_18%,var(--card))] text-[var(--accent)]",
  purple: "bg-[color-mix(in_srgb,#a855f7_16%,var(--card))] text-[color-mix(in_srgb,#a855f7_80%,var(--foreground))]",
};

type StatusBadgeProps = {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  /** Show a small dot indicator before the text */
  dot?: boolean;
};

export function StatusBadge({
  children,
  variant = "neutral",
  className,
  dot,
}: StatusBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black whitespace-nowrap",
        variantClasses[variant],
        className,
      )}
    >
      {dot ? (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
      ) : null}
      {children}
    </span>
  );
}

// ─── Presets for common status values ────────────────────────────────────────

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  // Event status
  UPCOMING: "info",
  ONGOING: "accent",
  FINISHED: "neutral",
  CANCELLED: "danger",
  // Publication
  PUBLISHED: "success",
  DRAFT: "neutral",
  // Schedule
  SCHEDULED: "success",
  // Reservation
  NEW: "warning",
  CONTACTED: "info",
  CONFIRMED: "success",
  COMPLETED: "success",
  // Availability
  available: "success",
  soldOut: "danger",
  // Booking mode
  SHARED: "neutral",
  PRIVATE: "accent",
  CUSTOM: "purple",
};

export function getStatusVariant(status: string): BadgeVariant {
  return STATUS_VARIANT_MAP[status] ?? "neutral";
}

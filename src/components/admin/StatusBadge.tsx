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
  success: "bg-[color-mix(in_srgb,#15803d_12%,white)] text-[#166534]",
  warning: "bg-amber-100 text-amber-800",
  info: "bg-sky-100 text-sky-800",
  danger: "bg-[color-mix(in_srgb,#dc2626_12%,white)] text-[#991b1b]",
  neutral: "bg-[color-mix(in_srgb,var(--muted)_14%,white)] text-[var(--muted)]",
  accent:
    "bg-[color-mix(in_srgb,var(--accent)_18%,white)] text-[var(--accent)]",
  purple: "bg-purple-100 text-purple-800",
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

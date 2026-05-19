import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border border-primary bg-primary text-white [&_*]:text-white hover:-translate-y-0.5 hover:shadow-[0_16px_30px_color-mix(in_srgb,var(--primary)_22%,transparent)]",
        secondary:
          "border border-line bg-[color-mix(in_srgb,var(--card)_58%,transparent)] text-ink hover:-translate-y-0.5",
        ghost: "text-ink hover:bg-[var(--surface)]",
        danger:
          "bg-red-600 text-white hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(220,38,38,0.24)]",
      },
      size: {
        sm: "min-h-9 px-3 py-2 text-sm",
        md: "min-h-11 px-4 py-3 text-sm",
        lg: "min-h-12 px-5 py-3.5 text-base",
        icon: "h-10 w-10 p-0",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
      fullWidth: false,
    },
  },
);

type ButtonBaseProps = VariantProps<typeof buttonVariants> & {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

type ButtonAsButton = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps | "className"> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps | "className" | "href"> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function ButtonContent({
  prefix,
  suffix,
  children,
}: Pick<ButtonBaseProps, "prefix" | "suffix" | "children">) {
  return (
    <>
      {prefix ? <span className="inline-flex shrink-0 items-center text-current">{prefix}</span> : null}
      {children ? <span className="text-current">{children}</span> : null}
      {suffix ? <span className="inline-flex shrink-0 items-center text-current">{suffix}</span> : null}
    </>
  );
}

export function Button(props: ButtonProps) {
  if ("href" in props && typeof props.href === "string") {
    const { href, target, rel, variant, size, fullWidth, prefix, suffix, className, children, ...linkProps } =
      props as ButtonAsLink;
    const classes = clsx(buttonVariants({ variant, size, fullWidth }), className);

    if (href.startsWith("/") && !target) {
      return (
        <Link {...linkProps} className={classes} href={href}>
          <ButtonContent prefix={prefix} suffix={suffix}>
            {children}
          </ButtonContent>
        </Link>
      );
    }

    return (
      <a
        {...linkProps}
        className={classes}
        href={href}
        rel={rel ?? (target === "_blank" ? "noreferrer" : undefined)}
        target={target}
      >
        <ButtonContent prefix={prefix} suffix={suffix}>
          {children}
        </ButtonContent>
      </a>
    );
  }

  const {
    type = "button",
    variant,
    size,
    fullWidth,
    prefix,
    suffix,
    className,
    children,
    ...buttonProps
  } = props as ButtonAsButton;
  const classes = clsx(buttonVariants({ variant, size, fullWidth }), className);

  return (
    <button {...buttonProps} className={classes} type={type}>
      <ButtonContent prefix={prefix} suffix={suffix}>
        {children}
      </ButtonContent>
    </button>
  );
}

export { buttonVariants };

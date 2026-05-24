import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import type React from "react";

const controlClasses =
  "border-line bg-page min-w-0 rounded-xl border text-sm font-bold outline-none transition placeholder:font-medium placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

type FieldProps = {
  children: React.ReactNode;
  className?: string;
  description?: React.ReactNode;
  descriptionClassName?: string;
  error?: React.ReactNode;
  htmlFor?: string;
  label?: React.ReactNode;
  labelClassName?: string;
  required?: boolean;
  reserveDescriptionSpace?: boolean;
};

export function Field({
  children,
  className,
  description,
  descriptionClassName,
  error,
  htmlFor,
  label,
  labelClassName,
  required,
  reserveDescriptionSpace,
}: FieldProps) {
  const descriptionText = error || description;
  const labelContent = label ? (
    <>
      {label}
      {required ? (
        <span aria-hidden="true" className="ml-1 text-red-600">
          *
        </span>
      ) : null}
    </>
  ) : null;

  return (
    <div className={clsx("grid gap-2 text-sm font-bold", className)}>
      {labelContent && htmlFor ? (
        <label className={clsx("subtle", labelClassName)} htmlFor={htmlFor}>
          {labelContent}
        </label>
      ) : null}
      {labelContent && !htmlFor ? (
        <span className={clsx("subtle", labelClassName)}>{labelContent}</span>
      ) : null}
      {children}
      {descriptionText || reserveDescriptionSpace ? (
        <p
          aria-live={error ? "polite" : undefined}
          className={clsx(
            "text-xs font-semibold leading-5",
            error ? "text-red-700" : "subtle",
            reserveDescriptionSpace && "min-h-5",
            descriptionClassName,
          )}
        >
          {descriptionText || "\u00a0"}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  inputClassName?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
};

export function Input({ className, inputClassName, prefix, suffix, ...props }: InputProps) {
  if (prefix || suffix) {
    return (
      <span className={clsx("relative block min-w-0", className)}>
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 text-[var(--muted)]">
            {prefix}
          </span>
        ) : null}
        <input
          {...props}
          className={clsx(
            controlClasses,
            "h-11 w-full px-3",
            prefix && "pl-10",
            suffix && "pr-10",
            inputClassName,
          )}
        />
        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 text-[var(--muted)]">
            {suffix}
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <input
      {...props}
      className={clsx(controlClasses, "h-11 w-full px-3", className, inputClassName)}
    />
  );
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      className={clsx(controlClasses, "min-h-24 w-full resize-y px-3 py-3", className)}
    />
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  selectClassName?: string;
};

export function Select({ children, className, selectClassName, ...props }: SelectProps) {
  return (
    <span className={clsx("relative block min-w-0", className)}>
      <select
        {...props}
        className={clsx(
          controlClasses,
          "h-11 w-full appearance-none px-3 pr-10",
          selectClassName,
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
    </span>
  );
}

type FieldTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
};

export function FieldTrigger({
  children,
  className,
  prefix,
  suffix,
  type = "button",
  ...props
}: FieldTriggerProps) {
  return (
    <button
      {...props}
      className={clsx(
        controlClasses,
        "flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left",
        className,
      )}
      type={type}
    >
      {prefix ? <span className="inline-flex shrink-0 text-[var(--muted)]">{prefix}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {suffix ? <span className="inline-flex shrink-0 text-[var(--muted)]">{suffix}</span> : null}
    </button>
  );
}

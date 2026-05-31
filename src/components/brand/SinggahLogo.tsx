import type { SVGProps } from "react";
import clsx from "clsx";

type SinggahLogoMarkProps = SVGProps<SVGSVGElement> & {
  title?: string;
};

type SinggahLogoProps = {
  className?: string;
  dotClassName?: string;
  markClassName?: string;
  markSvgClassName?: string;
  text?: string;
  textClassName?: string;
  withDot?: boolean;
};

export function SinggahLogoMark({ className, title, ...props }: SinggahLogoMarkProps) {
  return (
    <svg
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={className}
      fill="none"
      focusable="false"
      role={title ? "img" : undefined}
      viewBox="0 0 397 473"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M 55 44 L 40 67 L 40 206 L 47 223 L 133 299 L 133 442 L 120 452 L 109 439 L 109 350 L 96 349 L 98 452 L 73 454 L 59 447 L 56 350 L 42 349 L 40 440 L 46 455 L 66 467 L 177 467 L 197 455 L 220 467 L 331 467 L 343 462 L 356 441 L 355 349 L 341 350 L 338 447 L 323 454 L 299 452 L 301 349 L 288 350 L 286 444 L 274 452 L 264 443 L 263 302 L 275 286 L 345 228 L 355 213 L 356 66 L 351 53 L 331 40 L 219 40 L 200 52 L 177 40 Z M 324 53 L 335 57 L 341 65 L 341 208 L 331 220 L 259 280 L 249 294 L 248 442 L 251 452 L 249 454 L 226 454 L 216 450 L 209 440 L 209 300 L 215 291 L 273 243 L 299 217 L 302 208 L 302 64 L 299 54 Z M 120 55 L 127 57 L 133 65 L 134 158 L 149 157 L 147 53 L 170 53 L 178 55 L 186 62 L 189 158 L 209 157 L 209 66 L 216 57 L 227 53 L 251 55 L 248 65 L 249 158 L 263 157 L 264 64 L 270 57 L 276 55 L 288 68 L 286 210 L 200 286 L 135 233 L 109 206 L 109 68 Z M 65 55 L 73 53 L 96 53 L 98 55 L 94 71 L 95 210 L 97 216 L 112 233 L 179 289 L 188 301 L 188 440 L 181 450 L 170 454 L 147 454 L 145 452 L 149 441 L 149 300 L 147 293 L 138 280 L 67 221 L 56 208 L 56 65 Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function SinggahLogo({
  className,
  dotClassName,
  markClassName,
  markSvgClassName,
  text = "Singgah",
  textClassName,
  withDot = true,
}: SinggahLogoProps) {
  return (
    <span className={clsx("inline-flex min-w-0 items-center gap-2.5", className)}>
      <span
        className={clsx(
          "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--primary-strong)] text-[var(--primary-foreground)] shadow-sm ring-1 ring-black/5",
          markClassName,
        )}
      >
        <SinggahLogoMark className={clsx("h-[72%] w-[72%]", markSvgClassName)} />
      </span>
      <span
        className={clsx(
          "min-w-0 overflow-hidden text-xl leading-none font-black whitespace-nowrap",
          textClassName,
        )}
      >
        {text}
        {withDot ? <span className={clsx("text-[var(--accent)]", dotClassName)}>.</span> : null}
      </span>
    </span>
  );
}

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary";

// Shadows are copied from the .pri and .sec rules in the design files.
const base =
  "inline-flex h-9 items-center justify-center gap-[7px] whitespace-nowrap rounded-[10px] px-3 text-sm leading-none font-medium tracking-[-0.02em] max-md:h-11 max-md:px-3.5 disabled:cursor-not-allowed disabled:bg-fill disabled:bg-none disabled:text-muted disabled:shadow-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-hover shadow-[inset_0_0_6px_2px_rgba(255,255,255,.2),inset_0_1px_0_rgba(255,255,255,.3),0_3px_6px_rgba(0,0,0,.16),0_0_0_1px_var(--color-brand)]",
  secondary:
    "bg-linear-to-b from-surface to-fill-soft text-ink-strong hover:bg-fill hover:bg-none shadow-[0_1px_2px_rgba(40,40,40,.08),0_0_0_1px_var(--color-line)]",
};

export function buttonClass(variant: Variant = "secondary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`;
}

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "secondary",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
    </Link>
  );
}

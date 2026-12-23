import type { HTMLAttributes, ReactNode } from "react";

/** A white card: 16px radius, 1px line, no shadow. 20px padding, 16 on phone. */
export function Card({ className = "", ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`min-w-0 scroll-mt-3 rounded-2xl bg-surface p-4 shadow-[0_0_0_1px_var(--color-line)] sm:p-5 ${className}`}
      {...props}
    />
  );
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-base leading-[1.3] font-semibold tracking-[-0.02em] ${className}`}>{children}</h2>;
}

/** A bar that shows the true share of a total: 30% fills 30% of the track. */
export function Track({ share, className = "w-[88px]", ...rest }: { share: number } & HTMLAttributes<HTMLSpanElement>) {
  const width = Math.max(0, Math.min(100, share * 100));
  return (
    <span aria-hidden="true" {...rest} className={`block h-1.5 overflow-hidden rounded-[3px] bg-fill ${className}`}>
      <i className="block h-1.5 rounded-[3px] bg-brand" style={{ width: `${width}%` }} />
    </span>
  );
}

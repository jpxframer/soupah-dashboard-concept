import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/lib/icons";

interface Props {
  title: string;
  subtitle?: ReactNode;
  /** A link back to the page this one belongs to, shown above the title. */
  back?: { href: string; label: string };
  /** Buttons on the right of the header. */
  actions?: ReactNode;
  children?: ReactNode;
}

/** One page inside the main panel: header, body, and the footer line. */
export function Page({ title, subtitle, back, actions, children }: Props) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-[18px] sm:px-7">
        <div className="mr-auto max-sm:basis-full">
          {back && (
            <Link href={back.href} className="inline-flex min-h-6 items-center gap-1.5 text-muted hover:text-ink">
              <ArrowLeftIcon />
              {back.label}
            </Link>
          )}
          <h1 className={`text-lg leading-[1.35] font-medium tracking-[-0.02em] ${back ? "mt-0.5" : ""}`}>{title}</h1>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {actions}
      </header>
      <div className="flex flex-1 flex-col gap-3 px-3 pt-4 pb-5 sm:gap-4 sm:px-7 sm:pt-6 sm:pb-7">
        {children}
        <p className="mt-auto text-[13px] text-muted max-sm:order-2">
          Independent concept by Promise James. The family and all figures are invented.
        </p>
      </div>
    </>
  );
}

/** A plain card, used by the placeholder pages until each screen is built. */
export function Placeholder({ id, title, children }: { id?: string; title: string; children?: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-3 rounded-2xl p-4 shadow-[0_0_0_1px_var(--color-line)] sm:p-5">
      <h2 className="text-base leading-[1.3] font-semibold tracking-[-0.02em]">{title}</h2>
      {children && <div className="mt-1 text-muted">{children}</div>}
    </section>
  );
}

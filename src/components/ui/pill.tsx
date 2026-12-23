import type { HTMLAttributes } from "react";
import type { Status } from "@/data/marlowe";
import { statusWords } from "@/lib/format";

export const statusLabel: Record<Status, string> = statusWords;

const colours: Record<Status, string> = {
  verified: "bg-verified-bg text-verified",
  estimated: "bg-estimated-bg text-estimated",
  disputed: "bg-disputed-bg text-disputed",
  outdated: "bg-outdated-bg text-outdated",
  none: "bg-estimated-bg text-estimated",
};

/** A status pill. Colour never works alone: a word is always there. `label` replaces the status word, for example "Due now". */
export function Pill({ status, label, ...rest }: { status: Status; label?: string } & HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...rest} className={`inline-block rounded-full px-2.5 py-1 text-[13px] leading-[1.3] font-medium whitespace-nowrap ${colours[status]}`}>
      {label ?? statusLabel[status]}
    </span>
  );
}

/** The small coloured square beside a status. */
export const squareColour: Record<Status, string> = {
  verified: "bg-verified-sq",
  estimated: "bg-estimated-sq",
  disputed: "bg-disputed-sq",
  outdated: "bg-outdated-sq",
  none: "bg-estimated-sq",
};

export function Square({ status, className = "", ...rest }: { status: Status } & HTMLAttributes<HTMLSpanElement>) {
  return <span aria-hidden="true" {...rest} className={`size-2.5 flex-none rounded-[3px] ${squareColour[status]} ${className}`} />;
}

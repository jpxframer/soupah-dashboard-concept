import type { Status } from "@/data/marlowe";

export const statusLabel: Record<Status, string> = {
  verified: "Verified",
  estimated: "Estimated",
  disputed: "Disputed",
  outdated: "Out of date",
  none: "No value",
};

const colours: Record<Status, string> = {
  verified: "bg-verified-bg text-verified",
  estimated: "bg-estimated-bg text-estimated",
  disputed: "bg-disputed-bg text-disputed",
  outdated: "bg-outdated-bg text-outdated",
  none: "bg-estimated-bg text-estimated",
};

/** Status pill. Colour never works alone: the word is always there. */
export function Pill({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[13px] leading-[1.3] font-medium whitespace-nowrap ${colours[status]}`}>
      {statusLabel[status]}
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

export function Square({ status, className = "" }: { status: Status; className?: string }) {
  return <span aria-hidden="true" className={`size-2.5 flex-none rounded-[3px] ${squareColour[status]} ${className}`} />;
}

import type { ComponentType, SVGProps } from "react";
import type { Status } from "@/data/marlowe";
import {
  BankBoldIcon,
  BankIcon,
  ClockBoldIcon,
  ClockIcon,
  DocumentTextBoldIcon,
  DocumentTextIcon,
  HierarchyBoldIcon,
  HierarchyIcon,
  Home2BoldIcon,
  Home2Icon,
  Wallet3BoldIcon,
  Wallet3Icon,
} from "@/lib/icons";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

export type CountKey = "holdings" | "statements" | "loans";

export interface NavItem {
  label: string;
  href: string;
  icon: Icon;
  activeIcon: Icon;
  /** Which routes highlight this item. */
  match?: (path: string) => boolean;
  count?: CountKey;
}

export const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/",
    icon: Home2Icon,
    activeIcon: Home2BoldIcon,
    match: (p) => p === "/" || p === "/changes",
  },
  {
    label: "Holdings",
    href: "/holdings",
    icon: Wallet3Icon,
    activeIcon: Wallet3BoldIcon,
    match: (p) => p.startsWith("/holdings"),
    count: "holdings",
  },
  {
    label: "Statements",
    href: "/add",
    icon: DocumentTextIcon,
    activeIcon: DocumentTextBoldIcon,
    match: (p) => p.startsWith("/add"),
    count: "statements",
  },
  // These three scroll to their card on the Overview. They are never highlighted.
  { label: "Time to cash", href: "/#time-to-cash", icon: ClockIcon, activeIcon: ClockBoldIcon },
  { label: "Loans", href: "/#loans", icon: BankIcon, activeIcon: BankBoldIcon, count: "loans" },
  { label: "Who owns what", href: "/#who-owns-what", icon: HierarchyIcon, activeIcon: HierarchyBoldIcon },
];

/** The small square beside each status. */
export const statusSquare: Record<Status, string> = {
  verified: "bg-verified-sq",
  estimated: "bg-estimated-sq",
  disputed: "bg-disputed-sq",
  outdated: "bg-outdated-sq",
  none: "bg-estimated-sq",
};

/** Route for finding a holding: Holdings with its search field focused, and
 *  the search filled in when a name is given. */
export function findHref(query = ""): string {
  return query ? `/holdings?find=${encodeURIComponent(query)}` : "/holdings?find=1";
}

/** Sent when Find a holding is used, so Holdings focuses its search even if it is already open. */
export const FIND_EVENT = "find-holding";

export function askToFind(query = "") {
  // After the page change has started, so a Holdings page that is already open hears it.
  window.setTimeout(() => window.dispatchEvent(new CustomEvent(FIND_EVENT, { detail: query })), 0);
}

// Turns the maths into words on screen. Money comes in as whole thousands of pounds.

/** The minus sign used in the designs, not a hyphen. */
const MINUS = "\u2212";

/** Shown wherever a value is not known. Never £0.00m. */
export const UNKNOWN = "£\u2013";

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** 137_000 becomes "£137.00m". */
export function money(thousands: number | null): string {
  if (thousands === null) return UNKNOWN;
  const sign = thousands < 0 ? MINUS : "";
  return `${sign}£${(Math.abs(thousands) / 1000).toFixed(2)}m`;
}

/** 1_000 becomes "+£1.00m", -500 becomes "−£0.50m". */
export function signedMoney(thousands: number): string {
  return thousands > 0 ? `+${money(thousands)}` : money(thousands);
}

/** A change since October: "No change" when nothing moved. */
export function change(thousands: number | null): string {
  if (thousands === null) return UNKNOWN;
  return thousands === 0 ? "No change" : signedMoney(thousands);
}

/** 42_600 becomes "£42,600,000", as printed in a document. */
export function pounds(thousands: number): string {
  const sign = thousands < 0 ? MINUS : "";
  return `${sign}£${whole.format(Math.abs(thousands) * 1000)}`;
}

export function percent(value: number): string {
  return `${value}%`;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, month: MONTHS[m - 1], d };
}

/** "2026-11-30" becomes "30 Nov 2026". */
export function shortDate(iso: string): string {
  const { y, month, d } = parts(iso);
  return `${d} ${month.slice(0, 3)} ${y}`;
}

/** "2023-11-14" becomes "14 November 2023". */
export function longDate(iso: string): string {
  const { y, month, d } = parts(iso);
  return `${d} ${month} ${y}`;
}

/** The word for each status. Colour never works alone. */
export const statusWords = {
  verified: "Verified",
  estimated: "Estimated",
  disputed: "Disputed",
  outdated: "Out of date",
  none: "No value",
} as const;

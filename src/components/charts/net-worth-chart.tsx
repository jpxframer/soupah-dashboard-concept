"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { money } from "@/lib/format";
import { chartScale } from "@/lib/story";
import { useFigures } from "@/components/ui/loading";

export interface MonthPoint {
  month: string;
  year: number;
  value: number;
}

const W = 1100;
const H = 180;

/**
 * Net worth by month. Hover, tap or focus a month to read it in the title row.
 * Tab reaches the chart once; the arrow keys, Home and End move between months.
 */
/**
 * `drawn` is what the line, dot and readout show while net worth counts to a
 * new value; screen readers always get `points`, the final values.
 */
export function NetWorthChart({ points, drawn = points }: { points: MonthPoint[]; drawn?: MonthPoint[] }) {
  const { loading, fig } = useFigures();
  const last = points.length - 1;
  const [active, setActive] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = active ?? last;

  const { min, max, ticks } = chartScale([...points, ...drawn].map((p) => p.value));
  const x = (i: number) => (i / last) * W;
  const y = (v: number) => ((max - v) / (max - min)) * H;
  const left = (i: number) => (i / last) * 100;
  const line = drawn.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join("");

  const move = (i: number) => {
    const next = Math.max(0, Math.min(last, i));
    setActive(next);
    buttons.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const to = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  const p = drawn[shown];

  return (
    <>
      <div className="mb-[22px] flex items-center justify-between gap-x-3 gap-y-0.5 max-sm:flex-wrap">
        <h2 className="text-base leading-[1.3] font-semibold tracking-[-0.02em]">Net worth over 12 months</h2>
        <p aria-hidden="true" {...fig}>
          <span className="text-muted">
            {p.month} {p.year}
          </span>{" "}
          <span className="font-medium">{money(p.value)}</span>
        </p>
      </div>

      <div className="flex gap-3.5">
        <div aria-hidden="true" className="flex h-48 flex-col justify-between text-[13px] leading-none text-muted">
          {ticks.map((t) => (
            <span key={t} {...fig}>
              £{t / 1000}m
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1 px-3.5 pt-1.5 pb-8">
          <div
            className="relative h-[180px]"
            onMouseLeave={() => {
              if (!buttons.current.includes(document.activeElement as HTMLButtonElement)) setActive(null);
            }}
          >
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              <path
                d={ticks.map((t) => `M0 ${y(t)}H${W}`).join("")}
                stroke="var(--color-line)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {!loading && (
              <path
                d={line}
                fill="none"
                stroke="var(--color-brand)"
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              )}
            </svg>

            {!loading && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -mt-1.5 -ml-1.5 size-3 rounded bg-brand shadow-[0_0_0_3px_var(--color-surface)] motion-safe:transition-[left,top] motion-safe:duration-150"
              style={{ left: `${left(shown)}%`, top: `${(y(p.value) / H) * 100}%` }}
            />
            )}

            <div role="group" aria-label="Net worth by month. Use the arrow keys to move between months." inert={loading}>
              {points.map((pt, i) => (
                <button
                  key={`${pt.month}${pt.year}`}
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  tabIndex={i === shown ? 0 : -1}
                  aria-label={`${pt.month} ${pt.year}, ${money(pt.value)}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  onBlur={(e) => {
                    if (!buttons.current.includes(e.relatedTarget as HTMLButtonElement)) setActive(null);
                  }}
                  onKeyDown={(e) => onKey(e, i)}
                  className="absolute top-0 -bottom-7 rounded-md"
                  style={{ left: `${left(i)}%`, width: `${100 / last}%`, marginLeft: `${-50 / last}%` }}
                >
                  <span
                    className={`absolute inset-x-0 bottom-0 text-[13px] leading-none ${
                      i === shown ? "text-ink" : "text-muted"
                    } ${i % 2 === 0 && i !== last ? "max-sm:hidden" : ""}`}
                  >
                    <span {...fig}>{pt.month}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!loading && (
      <table className="sr-only">
        <caption>Net worth at the end of each month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Net worth</th>
          </tr>
        </thead>
        <tbody>
          {points.map((pt) => (
            <tr key={`${pt.month}${pt.year}`}>
              <th scope="row">
                {pt.month} {pt.year}
              </th>
              <td>{money(pt.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      )}
    </>
  );
}

"use client";

// Holdings: the bar of everything owned, status filters, search, grouping and
// the table. Filters and search work together; the total, the bar and the
// table all follow them.

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Status } from "@/data/marlowe";
import { FIND_EVENT } from "@/components/shell/nav";
import { Page } from "@/components/shell/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pill, statusLabel } from "@/components/ui/pill";
import { money, shortDate } from "@/lib/format";
import { DocumentDownloadIcon, SearchNormal1Icon } from "@/lib/icons";
import {
  barBlocks,
  csvFileName,
  holdingsCsv,
  holdingsView,
  statusFilters,
  summarise,
  type GroupBy,
  type LiveHolding,
  type StatusFilter,
} from "@/lib/story";
import { useStory } from "@/lib/use-story";

/** Block colours: the status squares, with text that reads on them. */
const blockColour: Record<Status, string> = {
  verified: "bg-verified-sq text-white",
  estimated: "bg-estimated-sq text-ink",
  disputed: "bg-disputed-sq text-white",
  outdated: "bg-outdated-sq text-ink",
  none: "bg-line text-ink",
};

const filterSquare: Record<Status, string> = {
  verified: "bg-verified-sq",
  estimated: "bg-estimated-sq",
  disputed: "bg-disputed-sq",
  outdated: "bg-outdated-sq",
  none: "bg-line",
};

export function Holdings() {
  const { state } = useStory();
  const s = summarise(state);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [by, setBy] = useState<GroupBy>("kind");
  const search = useRef<HTMLInputElement>(null);
  // "Find a holding" in the command menu lands here with ?find=1, or ?find= and
  // a holding's name, or sends FIND_EVENT when Holdings is already open. Focus
  // the search either way, filled in with the name when there is one.
  useEffect(() => {
    const find = (text: string) => {
      if (text) {
        setFilter("all");
        setQuery(text);
      }
      search.current?.focus({ preventScroll: true });
    };
    const asked = new URLSearchParams(window.location.search).get("find");
    if (asked !== null) {
      find(asked === "1" ? "" : asked);
      window.history.replaceState(window.history.state, "", "/holdings");
    }
    const onFind = (e: Event) => find((e as CustomEvent<string>).detail ?? "");
    window.addEventListener(FIND_EVENT, onFind);
    return () => window.removeEventListener(FIND_EVENT, onFind);
  }, []);

  const filters = statusFilters(state);
  // A status that has gone (Disputed once the house is settled) drops back to All.
  const active = filters.some((f) => f.id === filter) ? filter : "all";
  const view = holdingsView(state, active, query, by);
  const narrowed = active !== "all" || query.trim() !== "";

  const clear = () => {
    setFilter("all");
    setQuery("");
    search.current?.focus();
  };

  const download = () => {
    const blob = new Blob([holdingsCsv(view.rows, view.owned)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = csvFileName();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Page
      title="Holdings"
      subtitle={`${s.holdingCount} holdings, ${s.valuedCount} with a value`}
      actions={
        <Button onClick={download} disabled={view.rows.length === 0} className="max-sm:flex-1">
          <DocumentDownloadIcon className="flex-none" />
          Download
        </Button>
      }
    >
      <Card>
        <Bar
          total={view.total}
          owned={view.owned}
          label={narrowed ? `Shown, of ${money(view.owned)} owned` : "Everything owned"}
          shown={(id) => view.rows.some((r) => r.id === id)}
        />
        <div role="group" aria-label="Filter by status" className="mt-[18px] flex flex-wrap gap-2">
          {filters.map((f) => (
            <Button
              key={f.id}
              aria-pressed={active === f.id}
              onClick={() => setFilter(f.id)}
              className={active === f.id ? "shadow-[0_0_0_2px_var(--color-brand)]!" : ""}
            >
              {f.id !== "all" && <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${filterSquare[f.id]}`} />}
              {f.id === "all" ? "All" : statusLabel[f.id]}
              <span className="font-normal text-muted">{f.count}</span>
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <div className="mb-[18px] flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch">
          <label className="flex h-9 w-[280px] items-center gap-[9px] rounded-[10px] bg-fill px-3 text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand max-md:h-11 max-sm:w-auto">
            <SearchNormal1Icon className="flex-none" />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a holding"
              aria-label="Find a holding"
              className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
            />
          </label>
          <div role="group" aria-label="Group by" className="flex gap-0.5 rounded-[11px] bg-fill p-[3px]">
            {(["kind", "owner"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={by === g}
                onClick={() => setBy(g)}
                className={`h-[30px] rounded-lg px-3 font-medium whitespace-nowrap max-md:h-[38px] max-sm:flex-1 ${
                  by === g
                    ? "bg-surface text-ink shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.05)]"
                    : "text-estimated hover:text-ink"
                }`}
              >
                {g === "kind" ? "Kind" : "Owner"}
              </button>
            ))}
          </div>
        </div>

        {view.rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border-t border-line py-10 text-center">
            <p className="font-medium">No holding matches</p>
            <p className="text-muted">
              {query.trim() ? `Nothing matches “${query.trim()}”` : "Nothing has this status"}
              {active !== "all" && query.trim() ? ` with the ${statusLabel[active as Status]} filter.` : "."}
            </p>
            <Button onClick={clear}>Clear</Button>
          </div>
        ) : (
          <Table view={view} />
        )}
        <p aria-live="polite" className="sr-only">
          {view.rows.length === 0
            ? "No holding matches"
            : `${view.rows.length} ${view.rows.length === 1 ? "holding" : "holdings"} shown, ${money(view.total)}`}
        </p>
      </Card>
    </Page>
  );
}

const grid =
  "grid grid-cols-[1.75fr_1.35fr_1.7fr_1fr_1.35fr_1fr_.9fr] items-center gap-3 max-md:grid-cols-[2.1fr_1.4fr_1fr_.9fr] max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:items-start";

function Table({ view }: { view: ReturnType<typeof holdingsView> }) {
  return (
    <div role="table" aria-label="Holdings">
      <div role="row" className={`${grid} pb-2.5 text-muted`}>
        <span role="columnheader">Holding</span>
        <span role="columnheader" className="max-md:hidden">
          Owner
        </span>
        <span role="columnheader" className="max-md:hidden">
          Source
        </span>
        <span role="columnheader" className="max-md:hidden">
          Dated
        </span>
        <span role="columnheader" className="max-sm:hidden">
          Share
        </span>
        <span role="columnheader" className="max-sm:hidden">
          Status
        </span>
        <span role="columnheader" className="text-right">
          Value
        </span>
      </div>
      {view.groups.map((g) => (
        <div role="rowgroup" key={g.name}>
          <div role="row" className="-mx-2.5 flex gap-3 rounded-lg bg-fill-soft px-2.5 py-[9px] font-medium">
            <span role="rowheader" className="flex-1">
              {g.name}
            </span>
            <span role="cell">
              <span className="sr-only">Subtotal </span>
              {money(g.total)}
            </span>
          </div>
          {g.rows.map((h, i) => (
            <Row key={h.id} h={h} share={view.share(h)} first={i === 0} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Row({ h, share, first }: { h: LiveHolding; share: number | null; first: boolean }) {
  return (
    <div role="row" className={`${grid} py-3 ${first ? "" : "border-t border-line"}`}>
      <span role="rowheader" className="min-w-0">
        <span className="font-medium">{h.name}</span>
        <span className="hidden text-[13px] text-muted max-md:block">
          {h.source}, {shortDate(h.dated)}
        </span>
        <span className="mt-2 hidden max-sm:block">
          <Pill status={h.status} />
        </span>
      </span>
      <span role="cell" className="text-muted max-md:hidden">
        {h.owner}
      </span>
      <span role="cell" className="max-md:hidden">
        {h.source}
      </span>
      <span role="cell" className="text-muted max-md:hidden">
        {shortDate(h.dated)}
      </span>
      <span role="cell" className="flex items-center gap-3 max-sm:hidden">
        <span aria-hidden="true" className="block h-1.5 w-[88px] flex-none overflow-hidden rounded-[3px] bg-fill max-lg:w-[70px]">
          {share !== null && <i className="block h-1.5 rounded-[3px] bg-brand" style={{ width: `${share * 100}%` }} />}
        </span>
        {share !== null ? `${Math.round(share * 100)}%` : <span className="sr-only">No share</span>}
      </span>
      <span role="cell" className="max-sm:hidden">
        <Pill status={h.status} />
      </span>
      <span role="cell" className="text-right whitespace-nowrap">
        {h.value === null ? (
          <span className="text-muted">Not counted</span>
        ) : (
          <>
            <span className="block font-medium">{money(h.value)}</span>
            {h.was !== undefined && <span className="block text-[13px] text-muted">was {money(h.was)}</span>}
          </>
        )}
      </span>
    </div>
  );
}

/**
 * One block per holding with a value, each exactly its share of everything
 * owned. Hover, tap, slide a finger along it, or use the arrow keys to read a
 * block. Blocks hidden by the filters or the search fade back.
 */
function Bar({
  total,
  owned,
  label,
  shown,
}: {
  total: number;
  owned: number;
  label: string;
  shown: (id: string) => boolean;
}) {
  const { state } = useStory();
  const blocks = barBlocks(state);
  const [active, setActive] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const current = active !== null ? blocks[active] : null;

  const move = (i: number) => {
    const next = Math.max(0, Math.min(blocks.length - 1, i));
    setFocusIndex(next);
    setActive(next);
    buttons.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const to = { ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: blocks.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  // On a touch screen small blocks are thin: slide along the bar to pick one.
  const pickAt = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    const share = (x - r.left) / r.width;
    let edge = 0;
    for (let i = 0; i < blocks.length; i++) {
      edge += blocks[i].share;
      if (share <= edge || i === blocks.length - 1) {
        setActive(i);
        setFocusIndex(i);
        return;
      }
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    dragging.current = true;
    try {
      track.current?.setPointerCapture(e.pointerId);
    } catch {
      // Some pointers cannot be captured; picking still works while over the bar.
    }
    pickAt(e.clientX);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (dragging.current) pickAt(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <div>
          <h2 className="mb-2 text-muted">{label}</h2>
          <p className="figure">{money(total)}</p>
        </div>
        <p aria-live="polite" className="min-h-lh text-muted max-sm:min-h-[2lh] max-sm:basis-full">
          {current ? (
            <>
              <span className="font-medium text-ink">{current.name}</span>, {money(current.value)},{" "}
              {current.percent}% of everything owned, {statusLabel[current.status]}
            </>
          ) : (
            "Each block is a holding, coloured by its status"
          )}
        </p>
      </div>
      <div
        ref={track}
        role="group"
        aria-label={`Everything owned, ${money(owned)}, by holding. Use the arrow keys to move between holdings.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseLeave={() => {
          if (!buttons.current.includes(document.activeElement as HTMLButtonElement)) setActive(null);
        }}
        className="flex h-11 touch-none"
      >
        {blocks.map((b, i) => (
          <button
            key={b.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            tabIndex={i === focusIndex ? 0 : -1}
            aria-label={`${b.name}, ${money(b.value)}, ${b.percent}% of everything owned, ${statusLabel[b.status]}${shown(b.id) ? "" : ", hidden by the filter"}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => {
              setActive(i);
              setFocusIndex(i);
            }}
            onBlur={(e) => {
              if (!buttons.current.includes(e.relatedTarget as HTMLButtonElement)) setActive(null);
            }}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            // The button is exactly its share wide; the coloured fill leaves a
            // 3px gap on its right, so the gaps never bend the shares.
            className="group relative h-full flex-none rounded-lg focus-visible:outline-offset-1"
            style={{ width: `${b.share * 100}%` }}
          >
            <span
              className={`absolute inset-y-0 left-0 flex items-center overflow-hidden rounded-lg text-[13px] font-medium motion-safe:transition-opacity ${
                i === blocks.length - 1 ? "right-0" : "right-[3px]"
              } ${blockColour[b.status]} ${shown(b.id) ? "" : "opacity-25"} ${
                active === i ? "ring-2 ring-ink ring-offset-1" : ""
              }`}
            >
              {b.short && (
                <span className="px-3 whitespace-nowrap max-sm:hidden" aria-hidden="true">
                  {b.short} {b.percent}%
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

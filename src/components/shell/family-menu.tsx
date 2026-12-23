"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { family } from "@/data/marlowe";
import { ArrowDown2Icon } from "@/lib/icons";
import { useStory } from "@/lib/use-story";

interface Props {
  /** "side" is the sidebar and phone menu card, "top" the smaller one in the top bar. */
  variant: "side" | "top";
  /** Called after a menu item is chosen, so the phone menu can close too. */
  onChoose?: () => void;
}

const itemClass =
  "flex h-[38px] w-full items-center rounded-lg px-2.5 text-left text-ink-strong hover:bg-fill focus-visible:bg-fill max-md:h-11";

/** The family card. It opens a small menu: Restart demo, empty state, loading state. */
export function FamilyMenu({ variant, onChoose }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const router = useRouter();
  const { restart } = useStory();

  // Close on a click or tap outside.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  // Move focus to the first item when the menu opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [open]);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const choose = () => {
    setOpen(false);
    onChoose?.();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items.at(-1)?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const side = variant === "side";

  return (
    <div className={side ? "relative min-w-0 flex-1" : "relative min-w-0 flex-[0_1_auto] max-sm:flex-1"}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex w-full min-w-0 items-center gap-3 bg-surface text-left shadow-[0_0_0_1px_var(--color-line),0_1px_2px_rgba(40,40,40,.05)] ${
          side ? "rounded-2xl p-3" : "rounded-[14px] py-2 pr-3.5 pl-2"
        }`}
      >
        <Image
          src="/logo-mark.png"
          alt=""
          width={side ? 40 : 32}
          height={side ? 40 : 32}
          className="flex-none"
          priority
        />
        <span className="min-w-0 flex-1 leading-[1.35]">
          <span className="block truncate text-[15px] font-medium">Soupah</span>
          <span className="block truncate text-muted">{family.name}</span>
        </span>
        <ArrowDown2Icon size={16} className="flex-none text-muted" />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Demo"
          onKeyDown={onMenuKey}
          className="absolute top-[calc(100%+6px)] left-0 z-20 w-full min-w-[220px] rounded-[14px] bg-surface p-1.5 shadow-[0_0_0_1px_var(--color-line),0_14px_34px_rgba(0,0,0,.14)]"
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={itemClass}
            onClick={() => {
              restart();
              choose();
              router.push("/");
            }}
          >
            Restart demo
          </button>
          <Link href="/?view=empty" role="menuitem" tabIndex={-1} className={itemClass} onClick={choose}>
            See the empty state
          </Link>
          <Link href="/?view=loading" role="menuitem" tabIndex={-1} className={itemClass} onClick={choose}>
            See the loading state
          </Link>
        </div>
      )}
    </div>
  );
}

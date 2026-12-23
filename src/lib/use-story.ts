"use client";

// The demo's two choices, shared by every page and kept in sessionStorage
// so they survive moving between pages and a refresh.

import { useCallback, useSyncExternalStore } from "react";
import {
  cleanReason,
  clearState,
  readState,
  startState,
  writeState,
  type HarbourChoice,
  type StatementChoice,
  type StoryState,
} from "./story";

let current: StoryState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): StoryState {
  if (current === null) current = readState();
  return current;
}

function getServerSnapshot(): StoryState {
  return startState;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setState(next: StoryState) {
  current = next;
  writeState(next);
  listeners.forEach((l) => l());
}

export function useStory() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Saving a value replaces the reason; saving with none, or Undo, clears it.
  const setHarbour = useCallback((harbour: HarbourChoice, reason?: string) => {
    const next: StoryState = { ...getSnapshot(), harbour };
    delete next.reason;
    const clean = cleanReason(reason);
    setState(clean ? { ...next, reason: clean } : next);
  }, []);
  const setStatement = useCallback(
    (statement: StatementChoice) => setState({ ...getSnapshot(), statement }),
    [],
  );
  const setOpened = useCallback((opened: boolean) => {
    const next: StoryState = { ...getSnapshot() };
    if (opened) next.opened = true;
    else delete next.opened;
    setState(next);
  }, []);
  // The empty state sits beside the choices, so leaving it changes nothing else.
  const setEmpty = useCallback((empty: boolean) => {
    if ((getSnapshot().empty ?? false) === empty) return;
    const next: StoryState = { ...getSnapshot() };
    if (empty) next.empty = true;
    else delete next.empty;
    setState(next);
  }, []);
  const restart = useCallback(() => {
    clearState();
    setState(startState);
    clearState();
  }, []);

  return { state, setHarbour, setStatement, setOpened, setEmpty, restart };
}

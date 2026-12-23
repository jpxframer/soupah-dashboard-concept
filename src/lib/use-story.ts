"use client";

// The demo's two choices, shared by every page and kept in sessionStorage
// so they survive moving between pages and a refresh.

import { useCallback, useSyncExternalStore } from "react";
import {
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

  const setHarbour = useCallback((harbour: HarbourChoice) => setState({ ...getSnapshot(), harbour }), []);
  const setStatement = useCallback(
    (statement: StatementChoice) => setState({ ...getSnapshot(), statement }),
    [],
  );
  const restart = useCallback(() => {
    clearState();
    setState(startState);
    clearState();
  }, []);

  return { state, setHarbour, setStatement, restart };
}

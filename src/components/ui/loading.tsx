"use client";

import { createContext, useContext } from "react";

// While the Overview is loading, its real layout stays and only the figures
// turn into grey shapes, so nothing moves when they arrive. A figure is marked
// with data-fig; globals.css draws the shape over the same space.

export const LoadingContext = createContext(false);

const shape = { "data-fig": "", "aria-hidden": true } as const;
const shapeInert = { ...shape, inert: true } as const;

/** Props to spread on a figure: `fig` for text, `still` for anything you could click. */
export function useFigures() {
  const loading = useContext(LoadingContext);
  return { loading, fig: loading ? shape : {}, still: loading ? shapeInert : {} };
}

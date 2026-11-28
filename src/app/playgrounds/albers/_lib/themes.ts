import type { CSSProperties } from "react";

export type Surround = "light" | "dark";

type Theme = {
  bg: string;
  ink: string;
  /** CSS variables the components read, so one set of classes serves both. */
  vars: CSSProperties;
};

// Every pairing here is checked for WCAG AA contrast in themes.test.ts.
// Scoped as inline variables rather than global selectors, so nothing leaks
// onto other playgrounds' panels.
const make = (
  bg: string,
  ink: string,
  muted: string,
  line: string,
  hover: string,
): Theme => ({
  bg,
  ink,
  vars: {
    "--bg": bg,
    "--ink": ink,
    "--muted": muted,
    "--line": line,
    "--hover": hover,
  } as CSSProperties,
});

export const THEMES: Record<Surround, Theme> = {
  light: make(
    "#f2efe8",
    "#1a1916",
    "#57534b",
    "rgba(0,0,0,0.18)",
    "rgba(0,0,0,0.06)",
  ),
  dark: make(
    "#1d1c1a",
    "#efece5",
    "#b3aea4",
    "rgba(255,255,255,0.2)",
    "rgba(255,255,255,0.08)",
  ),
};

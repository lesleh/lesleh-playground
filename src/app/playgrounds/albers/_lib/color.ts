// Colour maths for the Albers playground.
//
// Colours are stored as OKLCH (perceptual lightness, chroma, hue) because
// that is the space the sliders work in: equal slider steps look like equal
// changes. They are rendered as gamut-mapped sRGB hex so that what the swatch
// strip reports is exactly what the screen shows.

export type Oklch = {
  /** Lightness, 0 (black) to 1 (white). */
  l: number;
  /** Chroma, 0 (grey) up to roughly 0.37 at the sRGB edge. */
  c: number;
  /** Hue angle in degrees, 0 to 360. */
  h: number;
};

export type Oklab = { L: number; a: number; b: number };
type Rgb = [number, number, number];

export const MAX_CHROMA = 0.3;

/** The neutral grey the reveal strips backgrounds down to. */
export const NEUTRAL: Oklch = { l: 0.62, c: 0, h: 0 };

export function oklchToOklab({ l, c, h }: Oklch): Oklab {
  const rad = (h * Math.PI) / 180;
  return { L: l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}

export function oklabToOklch({ L, a, b }: Oklab): Oklch {
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  // Hue is meaningless for greys; pin it so values read cleanly.
  return { l: L, c, h: c < 1e-4 ? 0 : h };
}

function oklabToLinearSrgb({ L, a, b }: Oklab): Rgb {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function linearSrgbToOklab([r, g, b]: Rgb): Oklab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

const toGamma = (x: number) =>
  x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
const toLinear = (x: number) =>
  x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;

const EPS = 1e-5;
const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -EPS && v <= 1 + EPS);

/**
 * Bring a colour inside sRGB by lowering its chroma while keeping lightness
 * and hue, which is the change the eye notices least.
 */
export function toGamut(color: Oklch): Oklch {
  const l = Math.min(1, Math.max(0, color.l));
  const base = { ...color, l };
  if (inGamut(oklabToLinearSrgb(oklchToOklab(base)))) return base;
  let lo = 0;
  let hi = base.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklabToLinearSrgb(oklchToOklab({ ...base, c: mid })))) lo = mid;
    else hi = mid;
  }
  return { ...base, c: lo };
}

function toSrgb(color: Oklch): Rgb {
  const linear = oklabToLinearSrgb(oklchToOklab(toGamut(color)));
  return linear.map((v) => Math.min(1, Math.max(0, toGamma(v)))) as Rgb;
}

export function toHex(color: Oklch): string {
  return (
    "#" +
    toSrgb(color)
      .map((v) =>
        Math.round(v * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export function fromHex(hex: string): Oklch {
  const n = parseInt(hex.replace("#", ""), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    toLinear(v / 255),
  ) as Rgb;
  return oklabToOklch(linearSrgbToOklab(rgb));
}

/** A short CSS-ish label for the swatch strip. */
export function formatOklch(color: Oklch): string {
  const g = toGamut(color);
  return `oklch(${(g.l * 100).toFixed(0)}% ${g.c.toFixed(3)} ${g.h.toFixed(0)})`;
}

/** Perceptual distance (ΔE in OKLab). About 0.02 is a just-noticeable step. */
export function deltaE(x: Oklch, y: Oklch): number {
  const p = oklchToOklab(toGamut(x));
  const q = oklchToOklab(toGamut(y));
  return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);
}

/** Two colours that render to the same hex are the same colour on screen. */
export function sameOnScreen(x: Oklch, y: Oklch): boolean {
  return toHex(x) === toHex(y);
}

// --- Contrast -------------------------------------------------------------

export function relativeLuminance(color: Oklch): number {
  const [r, g, b] = toSrgb(color).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(x: Oklch, y: Oklch): number {
  const a = relativeLuminance(x);
  const b = relativeLuminance(y);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const INK_DARK: Oklch = fromHex("#000000");
const INK_LIGHT: Oklch = fromHex("#ffffff");

/**
 * Pick black or white text for a user-chosen background, whichever has the
 * higher WCAG contrast. Every sRGB colour gets at least 4.5:1 from one of
 * the two, so labels on the plates always stay readable.
 */
export function inkFor(background: Oklch): "#000000" | "#ffffff" {
  return contrastRatio(background, INK_DARK) >=
    contrastRatio(background, INK_LIGHT)
    ? "#000000"
    : "#ffffff";
}

// --- Slider tracks --------------------------------------------------------

export type Channel = "l" | "c" | "h";

export const CHANNEL_RANGE: Record<Channel, [number, number]> = {
  l: [0, 1],
  c: [0, MAX_CHROMA],
  h: [0, 360],
};

/** A CSS gradient showing what each position on a channel's slider gives. */
export function trackGradient(color: Oklch, channel: Channel, stops = 13) {
  const [min, max] = CHANNEL_RANGE[channel];
  const parts: string[] = [];
  for (let i = 0; i < stops; i++) {
    const t = i / (stops - 1);
    const value = min + (max - min) * t;
    // Show hue at a readable chroma even when the colour itself is grey,
    // otherwise the hue track would be a flat bar.
    const probe =
      channel === "h"
        ? { ...color, h: value, c: Math.max(color.c, 0.08) }
        : { ...color, [channel]: value };
    parts.push(`${toHex(probe)} ${(t * 100).toFixed(1)}%`);
  }
  return `linear-gradient(to right, ${parts.join(", ")})`;
}

// --- Simultaneous contrast model -----------------------------------------

// How strongly a surrounding field pushes a small patch away from itself.
// Lightness contrast is a little weaker than hue/chroma contrast for small
// patches on large fields. These are rough, hand-tuned figures: the model is
// a hint, not a measurement. Your own eyes are the judge.
const INDUCTION_L = 0.35;
const INDUCTION_AB = 0.5;

/** A crude guess at how an inner patch looks on a given background. */
export function perceived(inner: Oklch, background: Oklch): Oklab {
  const i = oklchToOklab(toGamut(inner));
  const b = oklchToOklab(toGamut(background));
  return {
    L: i.L + INDUCTION_L * (i.L - b.L),
    a: i.a + INDUCTION_AB * (i.a - b.a),
    b: i.b + INDUCTION_AB * (i.b - b.b),
  };
}

/** The model's guess at how different two inner patches look in context. */
export function perceivedDifference(
  innerA: Oklch,
  backgroundA: Oklch,
  innerB: Oklch,
  backgroundB: Oklch,
): number {
  const p = perceived(innerA, backgroundA);
  const q = perceived(innerB, backgroundB);
  return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);
}

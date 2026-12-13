"use client";

import { useState } from "react";
import NextLink from "next/link";
import { NEUTRAL, toHex, type Oklch } from "../../_lib/color";
import { THEMES } from "../../_lib/themes";
import { ComparePanel } from "../ComparePanel";
import { OklchSliders } from "../OklchSliders";
import type { Pick } from "../Plate";
import { Sampler } from "../Sampler";

const NEUTRAL_HEX = toHex(NEUTRAL);
const FADE =
  "transition-[fill,opacity] duration-700 ease-in-out motion-reduce:transition-none";

// --- White / Munker–White --------------------------------------------------

type WhiteColours = { target: Oklch; stripeP: Oklch; stripeQ: Oklch };

const WHITE_PRESETS: { id: string; label: string; colours: WhiteColours }[] = [
  {
    id: "white",
    label: "White's illusion",
    colours: {
      target: { l: 0.6, c: 0, h: 0 },
      stripeP: { l: 0.12, c: 0, h: 0 },
      stripeQ: { l: 0.98, c: 0, h: 0 },
    },
  },
  {
    id: "munker-red",
    label: "Munker: red",
    colours: {
      target: { l: 0.6, c: 0.19, h: 30 },
      stripeP: { l: 0.5, c: 0.2, h: 265 },
      stripeQ: { l: 0.9, c: 0.17, h: 100 },
    },
  },
  {
    id: "munker-grey",
    label: "Munker: grey",
    colours: {
      target: { l: 0.65, c: 0, h: 0 },
      stripeP: { l: 0.55, c: 0.2, h: 150 },
      stripeQ: { l: 0.6, c: 0.24, h: 340 },
    },
  },
];

const ROWS = 14;
const ROW_H = 18;
const WIDTH = 480;
const HALF = WIDTH / 2;

function WhiteFigure({
  colours,
  revealed,
}: {
  colours: WhiteColours;
  revealed: boolean;
}) {
  const p = revealed ? NEUTRAL_HEX : toHex(colours.stripeP);
  const q = revealed ? NEUTRAL_HEX : toHex(colours.stripeQ);
  const target = toHex(colours.target);
  const height = ROWS * ROW_H;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      className="block w-full"
      role="img"
      aria-label="Horizontal stripes with grey bars. Left bars sit in one stripe colour, right bars in the other."
    >
      {Array.from({ length: ROWS }, (_, row) => {
        const fill = row % 2 === 0 ? p : q;
        return (
          <rect
            key={row}
            x={0}
            y={row * ROW_H}
            width={WIDTH}
            height={ROW_H}
            fill={fill}
            data-color={fill}
            className={FADE}
          />
        );
      })}
      {Array.from({ length: ROWS }, (_, row) => {
        if (row < 3 || row > ROWS - 4) return null;
        // Left bars replace P stripes (so Q flanks them); right bars replace Q.
        const onLeft = row % 2 === 0;
        const x = onLeft ? HALF * 0.25 : HALF + HALF * 0.25;
        return (
          <rect
            key={`t${row}`}
            x={x}
            y={row * ROW_H}
            width={HALF * 0.5}
            height={ROW_H}
            fill={target}
            data-color={target}
          />
        );
      })}
    </svg>
  );
}

// --- Bezold ------------------------------------------------------------------

type BezoldColours = { base: Oklch; lineA: Oklch; lineB: Oklch };

const BEZOLD_PRESETS: { id: string; label: string; colours: BezoldColours }[] =
  [
    {
      id: "red",
      label: "Red",
      colours: {
        base: { l: 0.58, c: 0.2, h: 28 },
        lineA: { l: 0.05, c: 0, h: 0 },
        lineB: { l: 1, c: 0, h: 0 },
      },
    },
    {
      id: "blue",
      label: "Blue",
      colours: {
        base: { l: 0.55, c: 0.15, h: 255 },
        lineA: { l: 0.05, c: 0, h: 0 },
        lineB: { l: 1, c: 0, h: 0 },
      },
    },
    {
      id: "coloured",
      label: "Coloured lines",
      colours: {
        base: { l: 0.7, c: 0.05, h: 200 },
        lineA: { l: 0.75, c: 0.17, h: 85 },
        lineB: { l: 0.5, c: 0.2, h: 300 },
      },
    },
  ];

const CELL = 16;
const B_W = 480;
const B_H = 240;

function BezoldFigure({
  colours,
  weight,
  revealed,
}: {
  colours: BezoldColours;
  weight: number;
  revealed: boolean;
}) {
  const base = toHex(colours.base);
  const halves = [
    { x: 0, line: toHex(colours.lineA) },
    { x: B_W / 2, line: toHex(colours.lineB) },
  ];
  return (
    <svg
      viewBox={`0 0 ${B_W} ${B_H}`}
      className="block w-full"
      role="img"
      aria-label="One base colour under a lattice of lines: dark lines on the left, light lines on the right."
    >
      {halves.map(({ x, line }, i) => (
        <g key={i}>
          <rect
            x={x}
            y={0}
            width={B_W / 2}
            height={B_H}
            fill={base}
            data-color={base}
          />
          <g className={FADE} style={{ opacity: revealed ? 0 : 1 }}>
            {Array.from({ length: Math.ceil(B_W / 2 / CELL) }, (_, k) => (
              <rect
                key={`v${k}`}
                x={x + k * CELL + (CELL - weight) / 2}
                y={0}
                width={weight}
                height={B_H}
                fill={line}
                data-color={line}
              />
            ))}
            {Array.from({ length: Math.ceil(B_H / CELL) }, (_, k) => (
              <rect
                key={`h${k}`}
                x={x}
                y={k * CELL + (CELL - weight) / 2}
                width={B_W / 2}
                height={weight}
                fill={line}
                data-color={line}
              />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

// --- Page --------------------------------------------------------------------

export function Assimilation() {
  const page = THEMES.light;
  const panel = THEMES.dark;

  const [whitePreset, setWhitePreset] = useState(WHITE_PRESETS[0].id);
  const [white, setWhite] = useState(WHITE_PRESETS[0].colours);
  const [whiteRevealed, setWhiteRevealed] = useState(false);

  const [bezoldPreset, setBezoldPreset] = useState(BEZOLD_PRESETS[0].id);
  const [bezold, setBezold] = useState(BEZOLD_PRESETS[0].colours);
  const [weight, setWeight] = useState(3);
  const [bezoldRevealed, setBezoldRevealed] = useState(false);

  const [eyedropper, setEyedropper] = useState<"white" | "bezold" | null>(null);
  const [picks, setPicks] = useState<Pick[]>([]);
  const addPick = (p: Pick) =>
    setPicks((prev) => (prev.length >= 2 ? [p] : [...prev, p]));
  const toggleEyedropper = (which: "white" | "bezold") => {
    setEyedropper((cur) => (cur === which ? null : which));
    setPicks([]);
  };

  return (
    <div
      className="min-h-full"
      style={{ ...page.vars, background: page.bg, color: page.ink }}
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-6">
        <header className="grid gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
            Albers · bonus
          </p>
          <h1 className="font-roboto-slab text-4xl font-black tracking-tight sm:text-5xl">
            Bezold &amp; White
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed">
            On the main page a colour pushes away from its surround. Make the
            neighbours thin enough, though, and the opposite happens: the colour
            soaks them up. This is assimilation, and it can beat contrast even
            when the surround is mostly the &ldquo;wrong&rdquo; colour.
          </p>
          <NextLink
            href="/playgrounds/albers"
            className="w-fit rounded-full border-2 border-[var(--ink)] px-3 py-1 text-sm font-semibold hover:bg-[var(--hover)]"
          >
            ← Back to the plates
          </NextLink>
        </header>

        <Demo
          title="White and Munker–White"
          intro="Every bar is the same colour. The left bars sit in one set of stripes, the right bars in the other. Munker found the effect is even stronger with coloured stripes."
          figure={
            <Sampler
              onPick={eyedropper === "white" ? addPick : undefined}
              picks={eyedropper === "white" ? picks : []}
            >
              <WhiteFigure colours={white} revealed={whiteRevealed} />
            </Sampler>
          }
          panel={panel}
          presets={WHITE_PRESETS}
          preset={whitePreset}
          onPreset={(id) => {
            const p = WHITE_PRESETS.find((x) => x.id === id)!;
            setWhitePreset(id);
            setWhite(p.colours);
            setWhiteRevealed(false);
          }}
          revealed={whiteRevealed}
          onReveal={() => setWhiteRevealed((r) => !r)}
          revealLabel="Strip the stripes"
          eyedropper={eyedropper === "white"}
          onEyedropper={() => toggleEyedropper("white")}
          picks={picks}
          onClearPicks={() => setPicks([])}
        >
          <OklchSliders
            label="Bars"
            color={white.target}
            onChange={(c) => setWhite({ ...white, target: c })}
          />
          <OklchSliders
            label="Stripe 1"
            color={white.stripeP}
            onChange={(c) => setWhite({ ...white, stripeP: c })}
          />
          <OklchSliders
            label="Stripe 2"
            color={white.stripeQ}
            onChange={(c) => setWhite({ ...white, stripeQ: c })}
          />
        </Demo>

        <Demo
          title="Bezold effect"
          intro="Wilhelm von Bezold, a rug designer, noticed he could change a whole pattern's colour by changing one thread. The base is identical on both sides; only the lattice differs."
          figure={
            <Sampler
              onPick={eyedropper === "bezold" ? addPick : undefined}
              picks={eyedropper === "bezold" ? picks : []}
            >
              <BezoldFigure
                colours={bezold}
                weight={weight}
                revealed={bezoldRevealed}
              />
            </Sampler>
          }
          panel={panel}
          presets={BEZOLD_PRESETS}
          preset={bezoldPreset}
          onPreset={(id) => {
            const p = BEZOLD_PRESETS.find((x) => x.id === id)!;
            setBezoldPreset(id);
            setBezold(p.colours);
            setBezoldRevealed(false);
          }}
          revealed={bezoldRevealed}
          onReveal={() => setBezoldRevealed((r) => !r)}
          revealLabel="Lift the lattice"
          eyedropper={eyedropper === "bezold"}
          onEyedropper={() => toggleEyedropper("bezold")}
          picks={picks}
          onClearPicks={() => setPicks([])}
        >
          <OklchSliders
            label="Base"
            color={bezold.base}
            onChange={(c) => setBezold({ ...bezold, base: c })}
          />
          <OklchSliders
            label="Left lines"
            color={bezold.lineA}
            onChange={(c) => setBezold({ ...bezold, lineA: c })}
          />
          <OklchSliders
            label="Right lines"
            color={bezold.lineB}
            onChange={(c) => setBezold({ ...bezold, lineB: c })}
          />
          <div className="grid grid-cols-[5.5rem_1fr_3.25rem] items-center gap-2">
            <label
              htmlFor="bezold-weight"
              className="text-xs text-[var(--muted)]"
            >
              Line weight
            </label>
            <input
              id="bezold-weight"
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full accent-[var(--ink)]"
            />
            <output
              htmlFor="bezold-weight"
              className="text-right font-mono text-xs tabular-nums"
            >
              {weight}px
            </output>
          </div>
        </Demo>
      </div>
    </div>
  );
}

function Demo({
  title,
  intro,
  figure,
  panel,
  presets,
  preset,
  onPreset,
  revealed,
  onReveal,
  revealLabel,
  eyedropper,
  onEyedropper,
  picks,
  onClearPicks,
  children,
}: {
  title: string;
  intro: string;
  figure: React.ReactNode;
  panel: (typeof THEMES)["dark"];
  presets: { id: string; label: string }[];
  preset: string;
  onPreset: (id: string) => void;
  revealed: boolean;
  onReveal: () => void;
  revealLabel: string;
  eyedropper: boolean;
  onEyedropper: () => void;
  picks: Pick[];
  onClearPicks: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4" aria-labelledby={`${title}-h`}>
      <div className="grid gap-1">
        <h2 id={`${title}-h`} className="font-roboto-slab text-2xl font-black">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed">{intro}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="self-start shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
          {figure}
        </div>
        <div
          className="grid content-start gap-4 rounded-lg p-4"
          style={{ ...panel.vars, background: panel.bg, color: panel.ink }}
        >
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={`${title} presets`}
          >
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === preset}
                onClick={() => onPreset(p.id)}
                className={`rounded border px-2.5 py-1 text-sm transition-colors ${
                  p.id === preset
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--line)] hover:bg-[var(--hover)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          {children}
          <div className="grid gap-3 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              aria-pressed={revealed}
              onClick={onReveal}
              className="w-fit rounded bg-[var(--ink)] px-4 py-2 text-sm font-bold text-[var(--bg)] hover:opacity-90"
            >
              {revealed ? "Put it back" : revealLabel}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={eyedropper}
                onChange={onEyedropper}
                className="h-4 w-4 accent-[var(--ink)]"
              />
              Eyedropper: compare any two spots
            </label>
            {eyedropper && (
              <ComparePanel picks={picks} onClear={onClearPicks} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

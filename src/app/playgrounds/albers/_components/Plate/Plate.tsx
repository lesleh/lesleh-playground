"use client";

import { NEUTRAL, inkFor, toHex, type Oklch } from "../../_lib/color";
import { Sampler } from "../Sampler";

export type RevealStyle = "strip" | "slide";

export type Pick = { hex: string; x: number; y: number };

type Props = {
  innerA: Oklch;
  innerB: Oklch;
  backgroundA: Oklch;
  backgroundB: Oklch;
  revealed: boolean;
  revealStyle: RevealStyle;
  /** When set, clicks sample the colour under the pointer. */
  onPick?: (pick: Pick) => void;
  picks?: Pick[];
};

const NEUTRAL_HEX = toHex(NEUTRAL);

/**
 * Two large fields, each with a small inner square: the basic Albers plate.
 * Revealing either fades the fields to neutral grey or slides them out of
 * the way, leaving the inners where they were.
 */
export function Plate({
  innerA,
  innerB,
  backgroundA,
  backgroundB,
  revealed,
  revealStyle,
  onPick,
  picks = [],
}: Props) {
  const sides = [
    { name: "A", inner: innerA, background: backgroundA, slide: "-101%" },
    { name: "B", inner: innerB, background: backgroundB, slide: "101%" },
  ];

  return (
    <Sampler onPick={onPick} picks={picks}>
      <div className="grid w-full grid-cols-2 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
        {sides.map(({ name, inner, background, slide }) => {
          const shown =
            revealed && revealStyle === "strip" ? NEUTRAL : background;
          const slidAway = revealed && revealStyle === "slide";
          const labelBg = slidAway ? NEUTRAL : shown;
          return (
            <div
              key={name}
              data-color={NEUTRAL_HEX}
              className="relative aspect-[4/5] overflow-hidden"
              style={{ background: NEUTRAL_HEX }}
            >
              <div
                data-color={toHex(shown)}
                className="absolute inset-0 transition-[background-color,transform] duration-700 ease-in-out motion-reduce:transition-none"
                style={{
                  backgroundColor: toHex(shown),
                  transform: slidAway ? `translateX(${slide})` : "none",
                }}
              />
              <div
                data-color={toHex(inner)}
                className="absolute left-1/2 top-1/2 aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2"
                style={{ background: toHex(inner) }}
              />
              <span
                className="pointer-events-none absolute left-2 top-1.5 font-mono text-xs font-semibold transition-colors duration-700"
                style={{ color: inkFor(labelBg) }}
              >
                {name}
              </span>
            </div>
          );
        })}
      </div>
    </Sampler>
  );
}

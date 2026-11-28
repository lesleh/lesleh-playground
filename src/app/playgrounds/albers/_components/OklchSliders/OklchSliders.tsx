"use client";

import { useId } from "react";
import {
  CHANNEL_RANGE,
  toHex,
  trackGradient,
  type Channel,
  type Oklch,
} from "../../_lib/color";

const CHANNELS: {
  key: Channel;
  name: string;
  step: number;
  format: (v: number) => string;
}[] = [
  {
    key: "l",
    name: "Lightness",
    step: 0.005,
    format: (v) => `${(v * 100).toFixed(0)}%`,
  },
  { key: "c", name: "Chroma", step: 0.002, format: (v) => v.toFixed(3) },
  { key: "h", name: "Hue", step: 1, format: (v) => `${v.toFixed(0)}°` },
];

type Props = {
  label: string;
  color: Oklch;
  onChange: (color: Oklch) => void;
};

/** Three OKLCH sliders whose tracks preview the colour along each axis. */
export function OklchSliders({ label, color, onChange }: Props) {
  const id = useId();
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 flex w-full items-center gap-2 text-sm font-semibold">
        <span
          aria-hidden
          className="inline-block h-4 w-4 rounded-sm border border-[var(--line)]"
          style={{ background: toHex(color) }}
        />
        {label}
      </legend>
      {CHANNELS.map(({ key, name, step, format }) => {
        const [min, max] = CHANNEL_RANGE[key];
        const inputId = `${id}-${key}`;
        return (
          <div
            key={key}
            className="grid grid-cols-[5.5rem_1fr_3.25rem] items-center gap-2"
          >
            <label htmlFor={inputId} className="text-xs text-[var(--muted)]">
              {name}
            </label>
            <input
              id={inputId}
              type="range"
              min={min}
              max={max}
              step={step}
              value={color[key]}
              aria-label={`${label} ${name.toLowerCase()}`}
              aria-valuetext={format(color[key])}
              onChange={(e) =>
                onChange({ ...color, [key]: Number(e.target.value) })
              }
              className="h-4 w-full cursor-pointer appearance-none rounded-full border border-[var(--line)] [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1.5px_white]"
              style={{ background: trackGradient(color, key) }}
            />
            <output
              htmlFor={inputId}
              className="text-right font-mono text-xs tabular-nums"
            >
              {format(color[key])}
            </output>
          </div>
        );
      })}
    </fieldset>
  );
}

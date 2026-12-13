import { NEUTRAL, deltaE, formatOklch, fromHex, toHex } from "../../_lib/color";
import type { Pick } from "../Plate";

type Props = { picks: Pick[]; onClear: () => void };

/**
 * The eyedropper's readout: the two sampled colours side by side on neutral
 * grey, with nothing else around them to bend how they look.
 */
export function ComparePanel({ picks, onClear }: Props) {
  const [a, b] = picks.map((p) => fromHex(p.hex));
  return (
    <section
      aria-label="Eyedropper comparison"
      aria-live="polite"
      className="grid gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Eyedropper</h3>
        {picks.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="rounded border border-[var(--line)] px-2 py-0.5 text-xs hover:bg-[var(--hover)]"
          >
            Clear
          </button>
        )}
      </div>
      {picks.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Click any two places on the plate.
        </p>
      ) : (
        <>
          <div
            className="flex justify-center gap-0 p-4"
            style={{ background: toHex(NEUTRAL) }}
          >
            {picks.map((p, i) => (
              <div
                key={i}
                className="h-14 w-14"
                style={{ background: p.hex }}
              />
            ))}
          </div>
          <ol className="grid gap-1 font-mono text-xs">
            {picks.map((p, i) => (
              <li key={i}>
                {i + 1}. {p.hex} · {formatOklch(fromHex(p.hex))}
              </li>
            ))}
          </ol>
          <p className="text-sm">
            {!b
              ? "Now click a second place."
              : a && toHex(a) === toHex(b)
                ? "Identical. Same pixels, whatever your eyes say."
                : `Different: ΔE ${deltaE(a, b).toFixed(3)} apart.`}
          </p>
        </>
      )}
    </section>
  );
}

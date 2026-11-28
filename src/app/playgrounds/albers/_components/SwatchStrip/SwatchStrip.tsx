import {
  deltaE,
  formatOklch,
  sameOnScreen,
  toHex,
  type Oklch,
} from "../../_lib/color";

type Swatch = { name: string; color: Oklch };

type Props = {
  swatches: Swatch[];
  /** The two inner colours, for the "are they really the same?" verdict. */
  pair: [Oklch, Oklch];
};

/** The true values behind the illusion, laid out on the page's own panel. */
export function SwatchStrip({ swatches, pair }: Props) {
  const same = sameOnScreen(pair[0], pair[1]);
  return (
    <section aria-label="Actual colour values" className="grid gap-3">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {swatches.map(({ name, color }) => (
          <li
            key={name}
            className="overflow-hidden rounded border border-[var(--line)]"
          >
            <div className="h-10" style={{ background: toHex(color) }} />
            <div className="px-2 py-1.5">
              <div className="text-xs font-semibold">{name}</div>
              <div className="font-mono text-[11px] text-[var(--muted)]">
                {formatOklch(color)}
              </div>
              <div className="font-mono text-[11px] text-[var(--muted)]">
                {toHex(color)}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        {same ? (
          <>
            <strong>Inner A and inner B are the same colour</strong> (
            {toHex(pair[0])}).
          </>
        ) : (
          <>
            <strong>Inner A and inner B are different colours</strong>, ΔE{" "}
            {deltaE(pair[0], pair[1]).toFixed(3)} apart in OKLab.
          </>
        )}
      </p>
    </section>
  );
}

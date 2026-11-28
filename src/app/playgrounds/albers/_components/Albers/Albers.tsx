"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import {
  CHALLENGES,
  LOOKS_DIFFERENT,
  LOOKS_SAME,
  challengesOf,
  type Challenge,
  type ChallengeKind,
} from "../../_lib/challenges";
import { perceivedDifference, type Oklch } from "../../_lib/color";
import { THEMES, type Surround } from "../../_lib/themes";
import { useCompletedChallenges } from "../../_lib/useCompletedChallenges";
import { ComparePanel } from "../ComparePanel";
import { OklchSliders } from "../OklchSliders";
import { Plate, type Pick, type RevealStyle } from "../Plate";
import { SwatchStrip } from "../SwatchStrip";

type Mode = ChallengeKind | "free";

type Colours = {
  innerA: Oklch;
  innerB: Oklch;
  backgroundA: Oklch;
  backgroundB: Oklch;
};

const MODES: { id: Mode; label: string; blurb: string }[] = [
  {
    id: "one-as-two",
    label: "One looks like two",
    blurb:
      "Both inner squares are exactly the same colour. Tune the two fields until they look different.",
  },
  {
    id: "two-as-one",
    label: "Two look like one",
    blurb:
      "The inner squares are different colours. Tune the two fields until they look identical.",
  },
  {
    id: "free",
    label: "Free play",
    blurb: "Every colour is yours to change. Build your own plate.",
  },
];

const FREE_START: Colours = {
  innerA: { l: 0.62, c: 0.09, h: 60 },
  innerB: { l: 0.62, c: 0.09, h: 60 },
  backgroundA: { l: 0.82, c: 0.14, h: 95 },
  backgroundB: { l: 0.42, c: 0.14, h: 285 },
};

const coloursOf = (c: Challenge): Colours => ({
  innerA: c.innerA,
  innerB: c.innerB,
  backgroundA: c.backgroundA,
  backgroundB: c.backgroundB,
});

export function Albers() {
  const [mode, setMode] = useState<Mode>("one-as-two");
  const [challengeId, setChallengeId] = useState(CHALLENGES[0].id);
  const [colours, setColours] = useState<Colours>(coloursOf(CHALLENGES[0]));
  const [freeColours, setFreeColours] = useState<Colours>(FREE_START);
  const [linkInners, setLinkInners] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [revealStyle, setRevealStyle] = useState<RevealStyle>("strip");
  const [surround, setSurround] = useState<Surround>("light");
  const [eyedropper, setEyedropper] = useState(false);
  const [picks, setPicks] = useState<Pick[]>([]);
  const { completed, markCompleted } = useCompletedChallenges();

  const challenge = CHALLENGES.find((c) => c.id === challengeId)!;
  const active = mode === "free" ? freeColours : colours;
  const page = THEMES.light;
  const panel = THEMES.dark;
  const mount = THEMES[surround];

  function loadChallenge(c: Challenge) {
    setChallengeId(c.id);
    setColours(coloursOf(c));
    setRevealed(false);
    setPicks([]);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setRevealed(false);
    setPicks([]);
    if (next !== "free") loadChallenge(challengesOf(next)[0]);
  }

  function update(key: keyof Colours, value: Oklch) {
    if (mode === "free") {
      setFreeColours((prev) => {
        const next = { ...prev, [key]: value };
        if (linkInners && key === "innerA") next.innerB = value;
        return next;
      });
    } else {
      setColours((prev) => ({ ...prev, [key]: value }));
    }
  }

  function addPick(p: Pick) {
    setPicks((prev) => (prev.length >= 2 ? [p] : [...prev, p]));
  }

  // "R" toggles the reveal, as long as focus isn't in a text field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "r" || e.metaKey || e.ctrlKey || e.altKey)
        return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        tag === "TEXTAREA" ||
        (tag === "INPUT" && (e.target as HTMLInputElement).type === "text")
      )
        return;
      setRevealed((r) => !r);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const modelDiff = perceivedDifference(
    active.innerA,
    active.backgroundA,
    active.innerB,
    active.backgroundB,
  );
  const modeInfo = MODES.find((m) => m.id === mode)!;
  const showStrip = revealed || mode === "free";

  return (
    <div
      className="min-h-full"
      style={{ ...page.vars, background: page.bg, color: page.ink }}
    >
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6">
        <header className="grid gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
              After Josef Albers, <cite>Interaction of Color</cite>, 1963
            </p>
            <h1 className="font-roboto-slab text-4xl font-black tracking-tight sm:text-5xl">
              Albers
            </h1>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed">
            A colour is never seen on its own. A small square takes on the
            opposite of whatever surrounds it, so the same paint can look like
            two colours and two paints can look like one. Tune the fields, then
            reveal the truth.
          </p>
          <nav aria-label="Modes" className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => switchMode(m.id)}
                className={`rounded-full border-2 px-3 py-1 text-sm font-semibold transition-colors ${
                  mode === m.id
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--ink)] hover:bg-[var(--hover)]"
                }`}
              >
                {m.label}
              </button>
            ))}
            <NextLink
              href="/playgrounds/albers/assimilation"
              className="rounded-full border-2 border-dashed border-[var(--ink)] px-3 py-1 text-sm font-semibold hover:bg-[var(--hover)]"
            >
              Bonus: Bezold &amp; White →
            </NextLink>
          </nav>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          {/* The plate on its mount. Sticky so it stays in view while the
              sliders scroll past on a phone. */}
          <div
            className="sticky top-0 z-10 grid gap-3 p-3 transition-colors sm:p-8 lg:top-4"
            style={{ ...mount.vars, background: mount.bg, color: mount.ink }}
          >
            <Plate
              {...active}
              revealed={revealed}
              revealStyle={revealStyle}
              onPick={eyedropper ? addPick : undefined}
              picks={eyedropper ? picks : []}
            />
            <p className="text-center text-xs text-[var(--muted)]">
              {mode === "free"
                ? "Your plate"
                : `${modeInfo.label}: ${challenge.title}`}
              {revealed ? " · revealed" : ""}
            </p>
          </div>

          {showStrip && (
            <div className="lg:col-start-1">
              <SwatchStrip
                swatches={[
                  { name: "Inner A", color: active.innerA },
                  { name: "Inner B", color: active.innerB },
                  { name: "Field A", color: active.backgroundA },
                  { name: "Field B", color: active.backgroundB },
                ]}
                pair={[active.innerA, active.innerB]}
              />
            </div>
          )}

          {/* Controls */}
          <aside
            aria-label="Controls"
            className="grid content-start gap-5 rounded-lg p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1"
            style={{ ...panel.vars, background: panel.bg, color: panel.ink }}
          >
            <div className="grid gap-2">
              <h2 className="text-base font-semibold">{modeInfo.label}</h2>
              <p className="text-sm text-[var(--muted)]">{modeInfo.blurb}</p>
            </div>

            {mode !== "free" && (
              <div className="grid gap-2">
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Challenges"
                >
                  {challengesOf(mode).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={c.id === challengeId}
                      onClick={() => loadChallenge(c)}
                      className={`rounded border px-2.5 py-1 text-sm transition-colors ${
                        c.id === challengeId
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--line)] hover:bg-[var(--hover)]"
                      }`}
                    >
                      {completed.includes(c.id) && (
                        <span aria-label="done">✓ </span>
                      )}
                      {c.title}
                    </button>
                  ))}
                </div>
                <p className="text-sm">
                  <span className="text-[var(--muted)]">Hint: </span>
                  {challenge.hint}
                </p>
              </div>
            )}

            <div className="grid gap-4">
              {mode === "free" && (
                <>
                  <OklchSliders
                    label={linkInners ? "Inners" : "Inner A"}
                    color={active.innerA}
                    onChange={(c) => update("innerA", c)}
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={linkInners}
                      onChange={(e) => {
                        setLinkInners(e.target.checked);
                        if (e.target.checked)
                          setFreeColours((p) => ({ ...p, innerB: p.innerA }));
                      }}
                      className="h-4 w-4 accent-[var(--ink)]"
                    />
                    Same colour for both inners
                  </label>
                  {!linkInners && (
                    <OklchSliders
                      label="Inner B"
                      color={active.innerB}
                      onChange={(c) => update("innerB", c)}
                    />
                  )}
                </>
              )}
              <OklchSliders
                label="Field A"
                color={active.backgroundA}
                onChange={(c) => update("backgroundA", c)}
              />
              <OklchSliders
                label="Field B"
                color={active.backgroundB}
                onChange={(c) => update("backgroundB", c)}
              />
            </div>

            <ModelMeter mode={mode} value={modelDiff} />

            <div className="grid gap-3 border-t border-[var(--line)] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={revealed}
                  onClick={() => {
                    if (!revealed && mode !== "free")
                      markCompleted(challengeId);
                    setRevealed((r) => !r);
                  }}
                  className="rounded bg-[var(--ink)] px-4 py-2 text-sm font-bold text-[var(--bg)] hover:opacity-90"
                >
                  {revealed ? "Hide the truth" : "Reveal"}
                  <kbd className="ml-2 rounded border border-current px-1 font-mono text-[10px] font-normal opacity-80">
                    R
                  </kbd>
                </button>
                {mode !== "free" && (
                  <button
                    type="button"
                    onClick={() => loadChallenge(challenge)}
                    className="rounded border border-[var(--line)] px-3 py-2 text-sm hover:bg-[var(--hover)]"
                  >
                    Reset
                  </button>
                )}
              </div>
              <Segmented
                label="Reveal by"
                value={revealStyle}
                onChange={setRevealStyle}
                options={[
                  { value: "strip", label: "Strip to grey" },
                  { value: "slide", label: "Slide away" },
                ]}
              />
              <Segmented
                label="Surround"
                value={surround}
                onChange={setSurround}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={eyedropper}
                  onChange={(e) => {
                    setEyedropper(e.target.checked);
                    setPicks([]);
                  }}
                  className="h-4 w-4 accent-[var(--ink)]"
                />
                Eyedropper: compare any two spots
              </label>
              {eyedropper && (
                <ComparePanel picks={picks} onClear={() => setPicks([])} />
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ModelMeter({ mode, value }: { mode: Mode; value: number }) {
  const scale = 0.2;
  const pct = Math.min(100, (value / scale) * 100);
  let verdict: string;
  if (value < LOOKS_SAME) verdict = "should read as one colour";
  else if (value > LOOKS_DIFFERENT)
    verdict = "should read as two clearly different colours";
  else verdict = "should look slightly different";
  const good =
    mode === "one-as-two"
      ? value > LOOKS_DIFFERENT
      : mode === "two-as-one"
        ? value < LOOKS_SAME
        : null;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-[var(--muted)]">
          A rough model of how the inners look
        </span>
        <span className="font-mono tabular-nums">{value.toFixed(3)}</span>
      </div>
      <div
        className="relative h-2 overflow-hidden rounded-full bg-[var(--line)]"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={scale}
        aria-valuenow={Number(value.toFixed(3))}
        aria-label="Modelled difference between the inner squares"
      >
        <div
          className="h-full bg-[var(--ink)] transition-[width]"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-0 h-full w-px bg-[var(--muted)]"
          style={{ left: `${(LOOKS_SAME / scale) * 100}%` }}
        />
        <div
          className="absolute top-0 h-full w-px bg-[var(--muted)]"
          style={{ left: `${(LOOKS_DIFFERENT / scale) * 100}%` }}
        />
      </div>
      <p className="text-xs">
        {good && <span aria-hidden>★ </span>}
        The model says they {verdict}. Your eyes have the final say.
      </p>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-20 text-[var(--muted)]">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="flex overflow-hidden rounded border border-[var(--line)]"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={`px-2.5 py-1 transition-colors ${
              o.value === value
                ? "bg-[var(--ink)] text-[var(--bg)]"
                : "hover:bg-[var(--hover)]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

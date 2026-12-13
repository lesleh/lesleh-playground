import {
  contrastRatio,
  deltaE,
  fromHex,
  inkFor,
  perceivedDifference,
  sameOnScreen,
  toGamut,
  toHex,
  type Oklch,
} from "./color";
import { CHALLENGES, LOOKS_DIFFERENT, LOOKS_SAME } from "./challenges";

describe("colour conversion", () => {
  it("round-trips hex through OKLCH", () => {
    for (const hex of ["#000000", "#ffffff", "#ff0000", "#3b82f6", "#7a6a3c"]) {
      expect(toHex(fromHex(hex))).toBe(hex);
    }
  });

  it("maps known OKLCH values to sRGB", () => {
    expect(toHex({ l: 1, c: 0, h: 0 })).toBe("#ffffff");
    expect(toHex({ l: 0, c: 0, h: 0 })).toBe("#000000");
    // Pure sRGB red is about oklch(62.8% 0.258 29.2).
    expect(toHex({ l: 0.628, c: 0.2577, h: 29.23 })).toBe("#ff0000");
  });

  it("pulls out-of-gamut colours in by chroma only", () => {
    const wild: Oklch = { l: 0.7, c: 0.3, h: 200 };
    const mapped = toGamut(wild);
    expect(mapped.l).toBe(0.7);
    expect(mapped.h).toBe(200);
    expect(mapped.c).toBeLessThan(0.3);
    expect(mapped.c).toBeGreaterThan(0.05);
  });

  it("treats identical colours as identical", () => {
    const x: Oklch = { l: 0.6, c: 0.1, h: 40 };
    expect(deltaE(x, { ...x })).toBe(0);
    expect(sameOnScreen(x, { ...x })).toBe(true);
  });
});

describe("text on user colours", () => {
  it("always finds an ink with at least 4.5:1 contrast", () => {
    let worst = Infinity;
    for (let l = 0; l <= 1; l += 0.02) {
      for (let c = 0; c <= 0.3; c += 0.05) {
        for (let h = 0; h < 360; h += 15) {
          const bg = { l, c, h };
          const ink = fromHex(inkFor(bg));
          worst = Math.min(worst, contrastRatio(bg, ink));
        }
      }
    }
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });
});

describe("challenges", () => {
  const NEUTRAL = { l: 0.6, c: 0, h: 0 };

  it.each(CHALLENGES.filter((c) => c.kind === "one-as-two"))(
    "$title starts with one colour that the model calls the same",
    (ch) => {
      expect(sameOnScreen(ch.innerA, ch.innerB)).toBe(true);
      expect(perceivedDifference(ch.innerA, NEUTRAL, ch.innerB, NEUTRAL)).toBe(
        0,
      );
    },
  );

  it.each(CHALLENGES.filter((c) => c.kind === "two-as-one"))(
    "$title starts with two colours that visibly differ",
    (ch) => {
      expect(sameOnScreen(ch.innerA, ch.innerB)).toBe(false);
      expect(
        perceivedDifference(
          ch.innerA,
          ch.backgroundA,
          ch.innerB,
          ch.backgroundB,
        ),
      ).toBeGreaterThan(LOOKS_SAME);
    },
  );

  // Coarse search over background pairs to prove each puzzle has an answer
  // inside the slider ranges.
  function bestPair(ch: (typeof CHALLENGES)[number], goal: "max" | "min") {
    const fields: Oklch[] = [];
    for (let l = 0.1; l <= 0.95; l += 0.085)
      for (const c of [0, 0.06, 0.12, 0.18])
        for (let h = 0; h < 360; h += c === 0 ? 360 : 30)
          fields.push({ l, c, h });
    let best = goal === "max" ? -Infinity : Infinity;
    for (const a of fields)
      for (const b of fields) {
        const d = perceivedDifference(ch.innerA, a, ch.innerB, b);
        best = goal === "max" ? Math.max(best, d) : Math.min(best, d);
      }
    return best;
  }

  it.each(CHALLENGES.filter((c) => c.kind === "one-as-two"))(
    "$title can be split apart",
    (ch) => expect(bestPair(ch, "max")).toBeGreaterThan(LOOKS_DIFFERENT),
  );

  it.each(CHALLENGES.filter((c) => c.kind === "two-as-one"))(
    "$title can be made to match",
    (ch) => expect(bestPair(ch, "min")).toBeLessThan(LOOKS_SAME),
  );
});

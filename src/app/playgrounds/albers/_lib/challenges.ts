import type { Oklch } from "./color";

export type ChallengeKind = "one-as-two" | "two-as-one";

export type Challenge = {
  id: string;
  kind: ChallengeKind;
  title: string;
  /** One line telling the player what to aim for. */
  hint: string;
  innerA: Oklch;
  innerB: Oklch;
  backgroundA: Oklch;
  backgroundB: Oklch;
};

// Both fields start as the same quiet grey, so the illusion is something the
// player builds rather than something handed to them.
const START: Oklch = { l: 0.6, c: 0, h: 0 };

export const CHALLENGES: Challenge[] = [
  // --- One colour looks like two ---------------------------------------
  {
    id: "ochre",
    kind: "one-as-two",
    title: "Ochre",
    hint: "Push one field towards yellow and the other towards violet-blue.",
    innerA: { l: 0.64, c: 0.08, h: 75 },
    innerB: { l: 0.64, c: 0.08, h: 75 },
    backgroundA: START,
    backgroundB: START,
  },
  {
    id: "grey",
    kind: "one-as-two",
    title: "Plain grey",
    hint: "Lightness is the strongest lever: make one field dark, the other pale.",
    innerA: { l: 0.6, c: 0, h: 0 },
    innerB: { l: 0.6, c: 0, h: 0 },
    backgroundA: START,
    backgroundB: START,
  },
  {
    id: "mauve",
    kind: "one-as-two",
    title: "Mauve",
    hint: "Try a red field against a blue one. Which way does the mauve lean?",
    innerA: { l: 0.58, c: 0.07, h: 330 },
    innerB: { l: 0.58, c: 0.07, h: 330 },
    backgroundA: START,
    backgroundB: START,
  },

  // --- Two colours look like one ---------------------------------------
  {
    id: "two-greys",
    kind: "two-as-one",
    title: "Two greys",
    hint: "A dark field lightens what sits on it. Which inner needs the help?",
    innerA: { l: 0.56, c: 0, h: 0 },
    innerB: { l: 0.64, c: 0, h: 0 },
    backgroundA: START,
    backgroundB: START,
  },
  {
    id: "two-tans",
    kind: "two-as-one",
    title: "Two tans",
    hint: "A field pushes its inner away from its own hue. Pull them together.",
    innerA: { l: 0.66, c: 0.07, h: 45 },
    innerB: { l: 0.66, c: 0.07, h: 85 },
    backgroundA: START,
    backgroundB: START,
  },
  {
    id: "two-sages",
    kind: "two-as-one",
    title: "Two sages",
    hint: "One is duller. A grey field makes colour look stronger; a vivid one drains it.",
    innerA: { l: 0.62, c: 0.04, h: 140 },
    innerB: { l: 0.62, c: 0.09, h: 140 },
    backgroundA: START,
    backgroundB: START,
  },
];

export const challengesOf = (kind: ChallengeKind) =>
  CHALLENGES.filter((c) => c.kind === kind);

// Thresholds for the model's verdict, in OKLab ΔE.
/** Below this, the model reckons two inners read as one colour. */
export const LOOKS_SAME = 0.02;
/** Above this, the model reckons one inner clearly reads as two. */
export const LOOKS_DIFFERENT = 0.06;

import type { NextPage } from "next";
import type { ComponentType } from "react";
import { PlaygroundCard } from "./_components/PlaygroundCard";
import { SpirographPreview } from "./playgrounds/spirograph/Preview";
import { NumberGuesserPreview } from "./playgrounds/number-guesser/Preview";
import { RockPaperScissorsPreview } from "./playgrounds/rock-paper-scissors/Preview";
import { HomerPreview } from "./playgrounds/homer/Preview";
import { LightsOutPreview } from "./playgrounds/lights-out/Preview";
import { UnitPricePreview } from "./playgrounds/unit-price/Preview";
import { SubgridCardsPreview } from "./playgrounds/subgrid-cards/Preview";
import { GradientsPreview } from "./playgrounds/gradients/Preview";
import { KittyComposerPreview } from "./playgrounds/kitty-composer/Preview";
import { GraphsPreview } from "./playgrounds/graphs/Preview";
import { PlanetsPreview } from "./playgrounds/planets/Preview";
import { FoodAnalyzerPreview } from "./playgrounds/food-analyzer/Preview";
import { AnimatePreview } from "./playgrounds/animate/Preview";
import { MotionPreview } from "./playgrounds/motion/Preview";
import { TreesPreview } from "./playgrounds/trees/Preview";
import { ConnectFourPreview } from "./playgrounds/connect-four/Preview";
import { TetrisAIPreview } from "./playgrounds/tetris-ai/Preview";
import { BoidsPreview } from "./playgrounds/boids/Preview";
import { ThreeBodyPreview } from "./playgrounds/three-body/Preview";
import { LotteryPreview } from "./playgrounds/lottery/Preview";
import { MemoryPreview } from "./playgrounds/memory/Preview";
import { SimonPreview } from "./playgrounds/simon/Preview";
import { ChickenCrossingPreview } from "./playgrounds/chicken-crossing/Preview";
import { WhackAMolePreview } from "./playgrounds/whack-a-mole/Preview";
import { NeuroevolutionPreview } from "./playgrounds/neuroevolution/Preview";
import { EvolvingWalkersPreview } from "./playgrounds/evolving-walkers/Preview";
import { GrokkingPreview } from "./playgrounds/grokking/Preview";
import { GrokkingDigitsPreview } from "./playgrounds/grokking-digits/Preview";

type Category =
  | "Games"
  | "AI"
  | "Simulations"
  | "Generative & Graphics"
  | "Interface & Motion";

const playgrounds = [
  {
    id: "simon",
    title: "Echo",
    description:
      "A Simon memory game. Watch the pattern of colours and tones, then tap it back. It grows every round.",
    href: "/playgrounds/simon",
    preview: SimonPreview,
    category: "Games",
  },
  {
    id: "whack-a-mole",
    title: "Whack-a-Mole",
    description:
      "Bonk the moles before they duck away. They speed up as the round runs down. Beat your high score.",
    href: "/playgrounds/whack-a-mole",
    preview: WhackAMolePreview,
    category: "Games",
  },
  {
    id: "chicken-crossing",
    title: "Fowl Play",
    description:
      "Get the chicken across the road, dodge the bikes and beat the clock. Each level gets faster.",
    href: "/playgrounds/chicken-crossing",
    preview: ChickenCrossingPreview,
    category: "Games",
  },
  {
    id: "spirograph",
    title: "Spirograph",
    description:
      "Draw mesmerizing spirograph patterns by rolling circles within circles.",
    href: "/playgrounds/spirograph",
    preview: SpirographPreview,
    category: "Generative & Graphics",
  },
  {
    id: "number-guesser",
    title: "Number Guesser",
    description:
      "Classic number guessing game with hints. How few guesses does it take?",
    href: "/playgrounds/number-guesser",
    preview: NumberGuesserPreview,
    category: "Games",
  },
  {
    id: "rock-paper-scissors",
    title: "Rock Paper Scissors",
    description: "Play the timeless game against the computer. Best of three!",
    href: "/playgrounds/rock-paper-scissors",
    preview: RockPaperScissorsPreview,
    category: "Games",
  },
  {
    id: "homer",
    title: "Homer Simpson",
    description: "Homer's eyes follow your cursor around the screen.",
    href: "/playgrounds/homer",
    preview: HomerPreview,
    category: "Interface & Motion",
  },
  {
    id: "lights-out",
    title: "Lights Out",
    description: "Toggle lights to clear the grid. Or let the auto-solver handle it.",
    href: "/playgrounds/lights-out",
    preview: LightsOutPreview,
    category: "Games",
  },
  {
    id: "unit-price",
    title: "Unit Price",
    description:
      "Compare products by unit price. Never overpay at the grocery store again.",
    href: "/playgrounds/unit-price",
    preview: UnitPricePreview,
    category: "Interface & Motion",
  },
  {
    id: "subgrid-cards",
    title: "Subgrid Cards",
    description: "Explore CSS subgrid with responsive card layouts.",
    href: "/playgrounds/subgrid-cards",
    preview: SubgridCardsPreview,
    category: "Interface & Motion",
  },
  {
    id: "kitty-composer",
    title: "Kitty Composer",
    description:
      "A TikTok video of my Mac app's pixel cats, drawn live from its composition. Scrub it, outline every sprite, turn layers off and move the camera.",
    href: "/playgrounds/kitty-composer",
    preview: KittyComposerPreview,
    category: "Generative & Graphics",
  },
  {
    id: "gradients",
    title: "Gradients",
    description: "Experiment with colour gradients and transitions.",
    href: "/playgrounds/gradients",
    preview: GradientsPreview,
    category: "Generative & Graphics",
  },
  {
    id: "graphs",
    title: "Graphs",
    description: "Interactive graph visualizations using D3.js.",
    href: "/playgrounds/graphs",
    preview: GraphsPreview,
    category: "Generative & Graphics",
  },
  {
    id: "planets",
    title: "Planets",
    description: "Watch planets orbit in smooth animations using the Motion library.",
    href: "/playgrounds/planets",
    preview: PlanetsPreview,
    category: "Simulations",
  },
  {
    id: "food-analyzer",
    title: "Food Analyzer",
    description:
      "AI-powered food analysis. Upload a photo and get instant nutritional insights.",
    href: "/playgrounds/food-analyzer",
    preview: FoodAnalyzerPreview,
    category: "AI",
  },
  {
    id: "animate",
    title: "Animate",
    description: "React Markdown animation experiments with smooth transitions.",
    href: "/playgrounds/animate",
    preview: AnimatePreview,
    category: "Interface & Motion",
  },
  {
    id: "motion",
    title: "Motion",
    description: "Motion library playground. Spring physics and animation primitives.",
    href: "/playgrounds/motion",
    preview: MotionPreview,
    category: "Interface & Motion",
  },
  {
    id: "trees",
    title: "Trees",
    description:
      "A tree of nested server and client components. See how the App Router composes the two.",
    href: "/playgrounds/trees",
    preview: TreesPreview,
    category: "Interface & Motion",
  },
  {
    id: "connect-four",
    title: "Connect 4",
    description: "Play Connect 4 against an AlphaZero-style AI trained via self-play.",
    href: "/playgrounds/connect-four",
    preview: ConnectFourPreview,
    category: "AI",
  },
  {
    id: "neuroevolution",
    title: "Neuroevolution",
    description:
      "A population of cars grow neural-net brains via a genetic algorithm, learning to drive a track live. No training data, just survival of the fittest.",
    href: "/playgrounds/neuroevolution",
    preview: NeuroevolutionPreview,
    category: "AI",
  },
  {
    id: "evolving-walkers",
    title: "Evolving Walkers",
    description:
      "A population of rigid-body robots evolve neural-net controllers live in the browser, learning to track a reference stride until they walk - and then run.",
    href: "/playgrounds/evolving-walkers",
    preview: EvolvingWalkersPreview,
    category: "AI",
  },
  {
    id: "grokking",
    title: "Grokking",
    description:
      "A neural network memorises modular addition, sits at chance on unseen sums for thousands of steps, then suddenly generalises.",
    href: "/playgrounds/grokking",
    preview: GrokkingPreview,
    category: "AI",
  },
  {
    id: "grokking-digits",
    title: "Learning Digits",
    description:
      "A neural network memorises 1,000 handwritten digits, stalls, then slowly improves on ones it has never seen. Draw your own and watch how sure it is.",
    href: "/playgrounds/grokking-digits",
    preview: GrokkingDigitsPreview,
    category: "AI",
  },
  {
    id: "tetris-ai",
    title: "Tetris AI",
    description: "Watch a neural network play Tetris. Trained with deep reinforcement learning.",
    href: "/playgrounds/tetris-ai",
    preview: TetrisAIPreview,
    category: "AI",
  },
  {
    id: "boids",
    title: "Boids",
    description: "3000 agents follow three simple rules and emergent murmurations appear.",
    href: "/playgrounds/boids",
    preview: BoidsPreview,
    category: "Simulations",
  },
  {
    id: "three-body",
    title: "Three Body Problem",
    description: "Three gravitating stars. Stable dances or chaos, depending where you start.",
    href: "/playgrounds/three-body",
    preview: ThreeBodyPreview,
    category: "Simulations",
  },
  {
    id: "lottery",
    title: "Lottery Simulator",
    description:
      "Play the UK Lotto at £2 a ticket. Run a million draws and watch the house always win.",
    href: "/playgrounds/lottery",
    preview: LotteryPreview,
    category: "Games",
  },
  {
    id: "memory",
    title: "Recall",
    description:
      "A memory matching game. Flip cards, find the pairs, beat your best across three difficulties.",
    href: "/playgrounds/memory",
    preview: MemoryPreview,
    category: "Games",
  },
] satisfies ReadonlyArray<{
  id: string;
  title: string;
  description: string;
  href: string;
  preview: ComponentType;
  category: Category;
}>;

const categoryOrder: Category[] = [
  "Games",
  "AI",
  "Simulations",
  "Generative & Graphics",
  "Interface & Motion",
];

const Home: NextPage = () => {
  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "#fffef5",
        backgroundImage: `
          linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)
        `,
        backgroundSize: "32px 32px",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12">
        {/* Header */}
        <header className="mb-16 relative">
          <div className="h-1 bg-black mb-6" />

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-black/50 tracking-widest uppercase mb-2">
                lesleh · web experiments
              </p>
              <h1 className="font-roboto-slab font-black text-[clamp(3.5rem,12vw,8rem)] leading-[0.9] text-black tracking-tight">
                Play<br />ground
              </h1>
            </div>

            <div className="hidden sm:flex items-center justify-center rotate-6 shrink-0">
              <div className="border-4 border-black rounded-full w-28 h-28 flex flex-col items-center justify-center text-center p-2">
                <span className="font-mono text-[9px] tracking-widest uppercase text-black leading-tight">
                  {playgrounds.length} demos
                </span>
                <span className="font-roboto-slab font-black text-2xl leading-none text-black">
                  ★
                </span>
                <span className="font-mono text-[9px] tracking-widest uppercase text-black leading-tight">
                  all free
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-1">
            <div className="h-2 bg-black flex-1" />
            <div className="h-2 bg-black w-8" />
            <div className="h-2 bg-black w-2" />
          </div>

          <p className="mt-4 font-mono text-sm text-black/50 max-w-md">
            A scratchpad of web experiments. Click anything that looks interesting.
          </p>
        </header>

        {/* Grouped sections */}
        {(() => {
          let runningIndex = 0;
          return categoryOrder.map((category) => {
            const items = playgrounds.filter((p) => p.category === category);
            if (items.length === 0) return null;

            return (
              <section key={category} className="mb-16 last:mb-0">
                <div className="flex items-baseline gap-4 mb-8">
                  <h2 className="font-roboto-slab font-black text-2xl sm:text-3xl text-black tracking-tight uppercase">
                    {category}
                  </h2>
                  <span className="font-mono text-xs text-black/40 tracking-widest">
                    {String(items.length).padStart(2, "0")}
                  </span>
                  <div className="h-0.5 bg-black flex-1 self-center" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
                  {items.map((playground) => {
                    const index = runningIndex++;
                    return (
                      <PlaygroundCard
                        key={playground.id}
                        title={playground.title}
                        description={playground.description}
                        href={playground.href}
                        preview={playground.preview}
                        index={index}
                      />
                    );
                  })}
                </div>
              </section>
            );
          });
        })()}

        {/* Footer rule */}
        <div className="mt-20 flex gap-1">
          <div className="h-2 bg-black w-2" />
          <div className="h-2 bg-black w-8" />
          <div className="h-2 bg-black flex-1" />
        </div>
        <p className="mt-4 font-mono text-xs text-black/30 text-right">
          made with curiosity
        </p>
      </div>
    </div>
  );
};

export default Home;

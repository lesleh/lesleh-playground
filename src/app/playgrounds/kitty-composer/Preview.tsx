"use client";

// A pixel cat with a red outline round it, as the player outlines each sprite it draws.
const cat = [
  "..X......X..",
  ".XOX....XOX.",
  ".XOOXXXXOOX.",
  ".XOOOOOOOOX.",
  "XOOEOOOOEOOX",
  "XOOOOPPOOOOX",
  "XOOOOOOOOOOX",
  ".XOOOOOOOOX.",
  ".XOOOOOOOOXX",
  ".XOOOOOOOOXOX",
  ".XOXOOOOXOXOX",
  ".XXXXXXXXXXX.",
];

const colours: Record<string, string> = { X: "#3b2314", O: "#f29a4a", E: "#1f2d3a", P: "#f4a3b5" };

export function KittyComposerPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#1d3b4a]">
      <svg viewBox="0 0 120 80" className="h-full w-full" shapeRendering="crispEdges">
        <rect x="0" y="62" width="120" height="18" fill="#2f5f6f" />
        <g transform="translate(46 22)">
          {cat.flatMap((row, y) =>
            [...row].map((cell, x) =>
              colours[cell] ? (
                <rect key={`${x}-${y}`} x={x * 3} y={y * 3} width="3" height="3" fill={colours[cell]} />
              ) : null,
            ),
          )}
        </g>
        <rect x="42" y="18" width="46" height="44" fill="none" stroke="#ff3b30" strokeWidth="1" />
        <text x="44" y="16" fill="#ff3b30" fontSize="5" fontFamily="monospace">
          cat-ginger-sit-0
        </text>
      </svg>
    </div>
  );
}

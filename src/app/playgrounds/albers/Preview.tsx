"use client";

import { useEffect, useRef, useState } from "react";
import { useIntersectionObserver } from "../../_hooks";
import { toHex } from "./_lib/color";

// The same ochre on both sides. The fields swing between a shared grey and a
// yellow/violet pair, and the inners appear to split apart and rejoin.
const INNER = toHex({ l: 0.64, c: 0.08, h: 75 });
const GREY = toHex({ l: 0.6, c: 0, h: 0 });
const FIELDS = [
  [GREY, GREY],
  [toHex({ l: 0.86, c: 0.15, h: 95 }), toHex({ l: 0.38, c: 0.13, h: 285 })],
];

export function AlbersPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useIntersectionObserver(containerRef);
  const [phase, setPhase] = useState(1);

  useEffect(() => {
    if (!isVisible) return;
    const id = setInterval(() => setPhase((p) => 1 - p), 2400);
    return () => clearInterval(id);
  }, [isVisible]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-[#f2efe8] p-6"
    >
      <div className="grid h-full max-h-40 w-full max-w-64 grid-cols-2 shadow-md">
        {FIELDS[phase].map((bg, i) => (
          <div
            key={i}
            className="relative transition-colors duration-1000"
            style={{ backgroundColor: bg }}
          >
            <div
              className="absolute left-1/2 top-1/2 aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2"
              style={{ background: INNER }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

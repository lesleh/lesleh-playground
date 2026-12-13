"use client";

import type { MouseEvent, ReactNode } from "react";
import type { Pick } from "../Plate";

type Props = {
  children: ReactNode;
  onPick?: (pick: Pick) => void;
  picks: Pick[];
  className?: string;
};

/**
 * Wraps any figure (HTML or SVG) whose regions carry a data-color attribute,
 * and turns clicks into eyedropper samples with numbered markers.
 */
export function Sampler({ children, onPick, picks, className = "" }: Props) {
  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if (!onPick) return;
    const target = (e.target as Element).closest("[data-color]");
    const hex = target?.getAttribute("data-color");
    if (!hex) return;
    const box = e.currentTarget.getBoundingClientRect();
    onPick({
      hex,
      x: ((e.clientX - box.left) / box.width) * 100,
      y: ((e.clientY - box.top) / box.height) * 100,
    });
  }

  return (
    <div
      onClick={handleClick}
      className={`relative ${onPick ? "cursor-crosshair" : ""} ${className}`}
    >
      {children}
      {picks.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-black font-mono text-[11px] font-bold text-white shadow-[0_0_0_1.5px_#000]"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}

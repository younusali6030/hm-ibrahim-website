"use client";

import { useEffect } from "react";

/**
 * Two small responses to a mouse, from one listener: the edge of a photo tile lights up nearest the pointer, and the
 * main button leans a few pixels towards it. Off on touch screens and with reduced motion.
 */
export function PointerFx() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let held: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      const tile = el?.closest<HTMLElement>(".tile");
      if (tile) {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
        tile.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const btn = el?.closest<HTMLElement>(".btn-main") ?? null;
      if (held && held !== btn) held.style.translate = "";
      held = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 10}px ${((e.clientY - r.top) / r.height - 0.5) * 6}px`;
      }
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}

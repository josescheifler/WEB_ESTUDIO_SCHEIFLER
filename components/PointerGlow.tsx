"use client";

import { useEffect, useRef } from "react";

type Props = { className?: string; color?: string; size?: number };

/**
 * Un halo suave que sigue al mouse dentro del elemento padre (que debe ser `relative` y `group`).
 * Solo con mouse: en pantallas táctiles no se monta el seguimiento.
 */
export default function PointerGlow({ className = "", color = "rgba(190,159,83,0.16)", size = 420 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = parent.getBoundingClientRect();
        el.style.setProperty("--gx", `${e.clientX - r.left}px`);
        el.style.setProperty("--gy", `${e.clientY - r.top}px`);
      });
    };
    parent.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      parent.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 ${className}`}
      style={{
        background: `radial-gradient(${size}px circle at var(--gx, 50%) var(--gy, 50%), ${color}, transparent 65%)`,
      }}
    />
  );
}

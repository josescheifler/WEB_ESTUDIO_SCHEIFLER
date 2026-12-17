"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
  /** "up": sube y entra en foco (por defecto). "clip": se descubre de abajo hacia arriba (fotos). */
  variant?: "up" | "clip";
};

/** Hace aparecer suavemente el contenido cuando entra en pantalla. */
export default function Reveal({ children, as: Tag = "div", delay = 0, className = "", variant = "up" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.dataset.visible = "true";
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.visible = "true";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${variant === "clip" ? "reveal-clip" : ""} ${className}`}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {/* El recorte va en una capa interna: si se recortara el elemento observado, nunca "entraría" en pantalla */}
      {variant === "clip" ? <div className="reveal-clip-layer absolute inset-0">{children}</div> : children}
    </Tag>
  );
}

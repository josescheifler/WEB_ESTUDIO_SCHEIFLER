import type { ReactNode } from "react";

/**
 * Título partido en líneas: dentro de un <Reveal>, cada línea sube desde detrás de su máscara,
 * una tras otra. Fuera de un Reveal (o con movimiento reducido) se ven quietas.
 */
export default function Lines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="mask-line">
          <span className="mask-inner" style={{ "--line": i } as React.CSSProperties}>
            {line}
          </span>
        </span>
      ))}
    </>
  );
}

import type { Metadata } from "next";

// Ruta sin enlaces desde el sitio y fuera de los buscadores.
export const metadata: Metadata = {
  title: "Clase pública",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function ClasePublicaLayout({ children }: { children: React.ReactNode }) {
  return children;
}

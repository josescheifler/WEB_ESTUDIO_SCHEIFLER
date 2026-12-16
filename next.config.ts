import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // En Vercel la optimización de imágenes funciona de serie (WebP/AVIF, tamaños por dispositivo).
    // Se mantiene el permiso para las fotos de Diario Junio.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.diariojunio.com.ar",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

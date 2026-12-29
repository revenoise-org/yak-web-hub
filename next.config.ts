import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Fotos y videos del editor. En la fase 8 suben directo al almacenamiento.
  experimental: { serverActions: { bodySizeLimit: "45mb" }, proxyClientMaxBodySize: "45mb" },
  async headers() {
    // Hasta publicar, los buscadores no deben guardar nada.
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;

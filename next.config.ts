import type { NextConfig } from "next";
import { client } from "./client";
import { BASE_HEADERS } from "./lib/security";

/** El dominio propio de la web, con o sin "www". */
const own = new URL(process.env.YAK_SITE_URL ?? client.site).hostname.replace(/^www\./, "").replaceAll(".", "\\.");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Fotos y videos del editor. En la fase 8 suben directo al almacenamiento.
  experimental: { serverActions: { bodySizeLimit: "45mb" }, proxyClientMaxBodySize: "45mb" },
  async headers() {
    // Las direcciones de prueba y el Hub nunca salen en buscadores. En el dominio propio lo decide Buscadores, en el Hub.
    return [{ source: "/:path*", headers: BASE_HEADERS }, { source: "/:path*", missing: [{ type: "host", value: `(?:www\\.)?${own}` }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;

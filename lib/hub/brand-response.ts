const types: Record<string, string> = { svg: "image/svg+xml", png: "image/png", pdf: "application/pdf", ttf: "font/ttf", otf: "font/otf" };

/** Entrega un archivo de la marca. `body`: `undefined` si Drive falló, `null` si no existe. */
export function brandFileResponse(name: string, body: ReadableStream<Uint8Array> | null | undefined, cache: string) {
  if (!body) return new Response(null, { status: body === undefined ? 502 : 404, headers: { "Cache-Control": "no-store" } });
  const type = types[name.split(".").pop()!.toLowerCase()];
  return new Response(body, { headers: {
    "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff",
    // Un SVG puede traer programas: aquí no corren.
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    "Content-Disposition": `${type.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  } });
}

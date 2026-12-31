// Sirve el manifiesto instalable y los iconos públicos de la instalación.
import { Hono } from "hono";
import type { CompanyBrand } from "./company-brand.ts";

export function installationWebRoutes(brandForInstallation: () => Promise<CompanyBrand | null>, assetLinks: () => unknown[]) {
  const app = new Hono();
  app.get("/manifest.webmanifest", async c => {
    const brand = await brandForInstallation();
    const name = brand?.name ?? "AgntiaPro";
    const icons = brand?.icon || brand?.logo
      ? [
          ...[192, 512].map(size => ({ src: `/app-icons/empresa-${size}.svg`, sizes: `${size}x${size}`, type: "image/svg+xml", purpose: "any" })),
          { src: "/app-icons/empresa-maskable.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
        ]
      : [
          { src: "/agntiapro-icon.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/app-icons/agntia-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/app-icons/agntia-maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ];
    return c.body(JSON.stringify({
      id: "/", name, short_name: name, lang: "es", start_url: "/?acceso=1", scope: "/",
      display: "standalone", background_color: brand?.secondary ?? "#f5f2ee",
      theme_color: brand?.primary ?? "#752cbf",
      icons,
    }), 200, { "Content-Type": "application/manifest+json", "Cache-Control": "no-store" });
  });
  app.get("/app-icons/:icon", async (c, next) => {
    const variant = /^empresa-(192|512|maskable)\.svg$/.exec(c.req.param("icon"))?.[1];
    if (!variant) return next();
    const size = variant === "maskable" ? 512 : Number(variant);
    const inset = variant === "maskable" ? 72 : 0;
    const brand = await brandForInstallation();
    const png = brand?.icon ?? brand?.logo;
    if (!png || !/^[A-Za-z0-9+/]+={0,2}$/.test(png)) return c.notFound();
    const fill = brand?.secondary && /^#[0-9a-f]{6}$/i.test(brand.secondary) ? brand.secondary : "#f5f2ee";
    const backdrop = inset ? `<rect width="${size}" height="${size}" fill="${fill}"/>` : "";
    return c.body(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${backdrop}<image x="${inset}" y="${inset}" width="${size - 2*inset}" height="${size - 2*inset}" href="data:image/png;base64,${png}"/></svg>`,
      200,
      { "Content-Type": "image/svg+xml", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    );
  });
  app.get("/.well-known/assetlinks.json", c =>
    c.json(assetLinks(), 200, { "Cache-Control": "public, max-age=300" }));
  return app;
}

export function androidAssetLinks(raw: string | undefined) {
  const fingerprints = [...new Set((raw ?? "").split(",").map(value => value.trim().toUpperCase()).filter(Boolean))];
  if (!fingerprints.length || fingerprints.length > 10 || fingerprints.some(value => !/^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value)))
    return [];
  return [{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: { namespace: "android_app", package_name: "com.agntiapro.android", sha256_cert_fingerprints: fingerprints },
  }];
}

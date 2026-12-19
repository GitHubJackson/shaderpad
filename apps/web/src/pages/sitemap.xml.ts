import type { APIRoute } from "astro";
import { EXAMPLES } from "@/shaders/examples";

const SITE = "https://shaderpad.lucaslib.net";

const STATIC_PATHS = [
  "/",
  "/examples/",
  "/learn/shader-fundamentals/",
  "/learn/glsl-uv-coordinates/",
  "/learn/glsl-noise-functions/",
  "/learn/glsl-fbm/",
  "/learn/webgpu-compute-shader/",
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = () => {
  const examplePaths = EXAMPLES.map((ex) => `/examples/${ex.id}/`);
  const urls = [...STATIC_PATHS, ...examplePaths];
  const lastmod = new Date().toISOString().slice(0, 10);

  const items = urls
    .map((path) => {
      const priority = path === "/" ? "1.0" : path === "/examples/" ? "0.9" : "0.8";
      return [
        "  <url>",
        `    <loc>${escapeXml(`${SITE}${path}`)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <priority>${priority}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    items,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};

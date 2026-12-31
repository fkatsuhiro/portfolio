import type { APIRoute } from "astro";

export const prerender = true;

export const GET: APIRoute = () => {
  const siteUrl = import.meta.env.SITE.replace(/\/$/, "");

  return new Response(
    `User-agent: *
Allow: /
Disallow: /a11y

Sitemap: ${siteUrl}/sitemap-index.xml
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};

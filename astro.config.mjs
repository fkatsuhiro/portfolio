import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  // Defaults are for GitHub Pages; the Cloudflare workflow overrides both
  // because Workers serves the site from the domain root.
  site: process.env.SITE_URL || "https://fkatsuhiro.github.io/portfolio",
  base: process.env.BASE_PATH || "/portfolio",

  i18n: {
    defaultLocale: "ja",
    locales: ["ja", "en", "ko"],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    tailwind(),
    react(),
    sitemap({
      filter: (page) => !page.includes("/a11y"),
    }),
  ],
});

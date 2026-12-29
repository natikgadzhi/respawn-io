import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
// Remark plugins
import remarkFigureCaption from "@microflash/remark-figure-caption";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeMermaid from "rehype-mermaid";
import callouts from "remark-callouts";
import wikilinks from "remark-wiki-link";
import { config } from "./blog.config.ts";
// Build integrations
import ogImagesIntegration from "./scripts/og-images-integration.ts";
// Rehype plugins
import rehypeExcalidraw from "./src/lib/rehypeExcalidraw.ts";
import rehypeTaskLabels from "./src/lib/rehypeTaskLabels.ts";
import remarkDek from "./src/lib/remarkDek.ts";
import remarkMark from "./src/lib/remarkMark.ts";

const baseURL = config.baseURL;

// Handle links for both posts and daily notes based on the link format
// If a link starts with "daily/", it links to a daily note, otherwise it's a post
const hrefTemplate = (permalink) => {
  if (permalink.startsWith("daily/")) {
    const dailySlug = permalink.replace("daily/", "");
    return `${baseURL}/daily/${dailySlug}`;
  }
  return `${baseURL}/posts/${permalink}`;
};
const pageResolver = (name) => [name];

// remark-gfm is not listed here: Astro applies GFM by default
// (markdown.gfm: true), so adding it would run the transform twice.
const remarkPlugins = [
  remarkDek,
  remarkMark,
  [remarkFigureCaption, { captionClassName: "text-center italic mx-auto block" }],
  [wikilinks, { pageResolver, hrefTemplate, aliasDivider: "|" }],
  callouts,
];

const rehypePlugins = [
  rehypeTaskLabels,
  [
    // Wrap rehypeMermaid so a missing Playwright browser (local dev, CI before install)
    // degrades gracefully instead of crashing the build.
    (options) => {
      const transformer = rehypeMermaid(options);
      return async (tree, file) => {
        try {
          await transformer(tree, file);
        } catch (e) {
          console.warn(
            `rehype-mermaid: skipping diagrams in ${file.history?.[0] ?? "unknown"} — ${e.message.slice(0, 120)}`,
          );
        }
      };
    },
    { strategy: "img-svg", dark: true },
  ],
  [
    rehypeExcalidraw,
    {
      className: "excalidraw-diagram",
    },
  ],
];

export default defineConfig({
  site: baseURL,
  integrations: [
    mdx(),
    // Emit clean URLs in the sitemap (strip .html) so they match the canonical
    // tags and nginx's 301 redirects — avoids Google flagging pages as
    // "Alternate page with proper canonical tag".
    sitemap({
      serialize(item) {
        // `/foo/index.html` → `/foo/`, `/foo.html` → `/foo`
        item.url = item.url.replace(/\/index\.html(\?|$)/, "/$1").replace(/\.html(\?|$)/, "$1");
        return item;
      },
    }),
    ogImagesIntegration(),
  ],
  markdown: {
    // Astro 7 defaults to the Sätteri processor; our remark/rehype plugins
    // need the unified one.
    processor: unified({ remarkPlugins, rehypePlugins }),
    // Use Astro's built-in Shiki syntax highlighting
    syntaxHighlight: {
      type: "shiki",
      // `mermaid` is rendered by rehype-mermaid; `pseudo-mermaid` is an
      // intentional pseudo-code fence in a post — exclude both from Shiki so it
      // doesn't warn "language doesn't exist, falling back to plaintext".
      excludeLangs: ["mermaid", "pseudo-mermaid"],
    },
    shikiConfig: {
      themes: {
        light: "catppuccin-latte",
        dark: "github-dark",
      },
      // Emit both themes as CSS variables so our media-query override can
      // pick between --shiki-light / --shiki-dark without fighting inline styles.
      defaultColor: false,
    },
  },
  build: {
    format: "file",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

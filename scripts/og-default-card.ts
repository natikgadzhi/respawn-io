import * as fs from "node:fs";
import { config } from "../blog.config.ts";
import { titleCase } from "../src/lib/titleCase.ts";

const MAX_POSTS = 5;

export interface CardPost {
  title: string;
  created: Date;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Inlined because the card is rendered from a string, with no base URL to load fonts from.
function fontFace(family: "serif" | "mono", weight: number, style: "normal" | "italic"): string {
  const file = `node_modules/@fontsource/ibm-plex-${family}/files/ibm-plex-${family}-latin-${weight}-${style}.woff2`;
  const data = fs.readFileSync(file).toString("base64");
  return `@font-face { font-family: "plex-${family}"; font-weight: ${weight}; font-style: ${style}; src: url(data:font/woff2;base64,${data}) format("woff2"); }`;
}

/** Share image for pages without their own: the site name over the latest posts. */
export function generateDefaultCard(posts: CardPost[]): string {
  const rows = [...posts]
    .sort((a, b) => b.created.getTime() - a.created.getTime())
    .slice(0, MAX_POSTS)
    .map(
      ({ title, created }) =>
        `<li><span class="title">${escapeHtml(titleCase(title))}</span><span class="year">${created.getUTCFullYear()}</span></li>`,
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    ${fontFace("serif", 400, "normal")}
    ${fontFace("serif", 400, "italic")}
    ${fontFace("serif", 600, "normal")}
    ${fontFace("mono", 400, "normal")}
    ${fontFace("mono", 500, "normal")}

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      position: relative;
      width: 1200px;
      height: 630px;
      padding: 60px 68px;
      overflow: hidden;
      background: #fffcf0;
      color: #100f0f;
      font-family: "plex-serif", serif;
    }

    header { display: flex; align-items: baseline; justify-content: space-between; }
    h1 { font-size: 124px; font-weight: 600; line-height: 1; letter-spacing: -0.035em; margin-left: -4px; }
    .url { font: 500 26px "plex-mono", monospace; color: #205ea6; }
    .tagline { margin: 18px 0 38px; font-size: 33px; font-style: italic; color: #575653; }

    ul { list-style: none; }
    li { display: flex; align-items: baseline; gap: 40px; padding: 12px 0; border-top: 1.5px solid #cecdc3; font-size: 31px; }
    .title { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .year { font: 400 23px "plex-mono", monospace; color: #6f6e69; }

    .fade { position: absolute; inset: auto 0 0; height: 190px; background: linear-gradient(#fffcf000, #fffcf0 88%); }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(config.title.replace("'", "’"))}</h1>
    <span class="url">${new URL(config.baseURL).host}</span>
  </header>
  <p class="tagline">${escapeHtml(config.description)}</p>
  <ul>${rows}</ul>
  <div class="fade"></div>
</body>
</html>
`;
}

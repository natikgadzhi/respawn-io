import { config } from "../../blog.config";

const MAX_TITLE_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 155;

/** Append the site name to a page title when search results have room for it. */
export function getDocumentTitle(title: string): string {
  if (title.includes(config.title)) return title;
  const full = `${title} | ${config.title}`;
  return full.length <= MAX_TITLE_LENGTH ? full : title;
}

/** List as many post titles as fit in a meta description. */
export function getTagDescription(tag: string, titles: string[]): string {
  let description = `Posts and notes about ${tag} by ${config.author.name}`;
  titles.forEach((title, i) => {
    const next = `${description}${i === 0 ? ": " : ", "}${title}`;
    if (next.length < MAX_DESCRIPTION_LENGTH) description = next;
  });
  return /[.!?]$/.test(description) ? description : `${description}.`;
}

export interface ArticleDates {
  published: Date;
  modified: Date;
}

interface PageMeta {
  title: string;
  description: string;
  url: string;
  image: string;
  article?: ArticleDates;
}

/** schema.org JSON-LD, escaped for embedding in a <script> tag. */
export function getStructuredData({ title, description, url, image, article }: PageMeta): string {
  const author = {
    "@type": "Person",
    name: config.author.name,
    url: `${config.baseURL}/about`,
    sameAs: [config.author.github, config.author.twitterURL, config.author.fediverseURL],
  };
  const data = article
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: title,
        description,
        image,
        datePublished: article.published.toISOString(),
        dateModified: article.modified.toISOString(),
        mainEntityOfPage: url,
        author,
        publisher: author,
      }
    : {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: config.title,
        description: config.description,
        url: `${config.baseURL}/`,
        publisher: author,
      };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

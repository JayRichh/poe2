import sanitize from "sanitize-html";

/**
 * Sanitize untrusted HTML before it reaches a `dangerouslySetInnerHTML` sink.
 *
 * The news / patch-notes content is scraped verbatim from third-party forum
 * posts (pathofexile.com), so it must be treated as hostile: a post containing
 * `<script>`, `<img onerror>`, `<iframe>`, or a `javascript:` URL would
 * otherwise execute on our origin (stored XSS). Only the tags and attributes
 * listed here survive.
 *
 * Call it from Server Components only and pass the result down: it keeps the
 * parser out of the browser bundle.
 */
export function sanitizeHtml(dirty: string | null | undefined): string {
  return sanitize(dirty ?? "", {
    allowedTags: [...sanitize.defaults.allowedTags, "img", "details", "summary", "del", "ins"],
    allowedAttributes: {
      "*": ["class", "id", "title"],
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading", "decoding"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: attribs.target ? { ...attribs, rel: "noopener noreferrer" } : attribs,
      }),
    },
  });
}

/** Page already has an h1; article HTML must not add another. */
export const demoteH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, "<$1h2");

/** Body of a post on the patch-note list: line breaks become paragraphs, then it is sanitized. */
export const listPostHtml = (content: string) =>
  demoteH1(
    sanitizeHtml(
      content
        .replace(/\n/g, "<br/>")
        .replace(/<br\/?>\s*<br\/?>/g, "</p><p>")
        .replace(/<br\/?>\s*<(h[1-6]|ul|ol|li)/g, "<$1")
        .replace(/<\/(h[1-6]|ul|ol|li)>\s*<br\/?>/g, "</$1>")
    )
  );

/** First section of a post, for the home page carousel. */
export const previewHtml = (content: string) =>
  demoteH1(sanitizeHtml(content.split("<br><br>")[0].replace(/<h3>.*?<\/h3>/, "")));

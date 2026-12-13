import { LEGAL_DOCUMENTS, type LegalDocument } from "./documents.ts";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Path of the generated GitHub Pages copy, relative to the repo root. */
export function legalSitePath(document: LegalDocument) {
  return `site/${document.slug}/index.html`;
}

/** Static GitHub Pages copy of a legal document, generated from documents.ts. */
export function renderLegalSiteHtml(document: LegalDocument) {
  const others = LEGAL_DOCUMENTS.filter((other) => other.slug !== document.slug);
  const title = escapeHtml(document.title);
  const body = document.sections
    .flatMap((section) => [
      ...(section.heading ? [`        <h2>${escapeHtml(section.heading)}</h2>`] : []),
      // The legal contact address is published on purpose (public-ok check).
      `        <p>${escapeHtml(section.body)}</p>${section.body.includes("@") ? " <!-- public-ok: legal contact -->" : ""}`,
    ])
    .join("\n");
  const backlinks = others
    .map((other) => `        <a href="../${other.slug}/">${escapeHtml(other.title)}</a>`)
    .join("\n");

  return `<!DOCTYPE html>
<!-- Generated from src/lib/legal/documents.ts by \`npm run legal:site\`. Do not edit by hand. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} | Give Yourself a Raise</title>
    <meta
      name="description"
      content="${title} for the Give Yourself a Raise personal finance dashboard."
    />
    <link rel="stylesheet" href="../styles.css" />
  </head>
  <body>
    <main class="shell narrow">
      <section class="article-hero">
        <p class="eyebrow">Give Yourself a Raise</p>
        <h1>${title}</h1>
        <p class="lede">Last updated: ${escapeHtml(document.updated)}</p>
      </section>

      <article class="article">
${body}
      </article>

      <nav class="backlinks">
        <a href="../">Public pages home</a>
${backlinks}
      </nav>
    </main>
  </body>
</html>
`;
}

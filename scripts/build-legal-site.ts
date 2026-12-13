/**
 * Regenerate the GitHub Pages copies of the privacy policy and terms
 * (site/privacy/index.html, site/terms/index.html) from src/lib/legal/documents.ts.
 */

import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { LEGAL_DOCUMENTS } from "../src/lib/legal/documents.ts";
import { legalSitePath, renderLegalSiteHtml } from "../src/lib/legal/site-html.ts";

for (const document of LEGAL_DOCUMENTS) {
  writeFileSync(join(process.cwd(), legalSitePath(document)), renderLegalSiteHtml(document), "utf8");
  console.log(`wrote ${legalSitePath(document)}`);
}

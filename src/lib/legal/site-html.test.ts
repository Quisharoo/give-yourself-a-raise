import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { LEGAL_DOCUMENTS } from "./documents.ts";
import { legalSitePath, renderLegalSiteHtml } from "./site-html.ts";

for (const document of LEGAL_DOCUMENTS) {
  test(`${legalSitePath(document)} matches the owned ${document.title} text`, () => {
    const committed = readFileSync(join(process.cwd(), legalSitePath(document)), "utf8");
    assert.equal(
      committed,
      renderLegalSiteHtml(document),
      `${legalSitePath(document)} is stale: run \`npm run legal:site\` and commit the result`,
    );
  });
}

test("site copies carry every section of the owned text", () => {
  for (const document of LEGAL_DOCUMENTS) {
    const html = renderLegalSiteHtml(document);
    assert.match(html, new RegExp(`Last updated: ${document.updated}`));
    for (const section of document.sections) {
      if (section.heading) assert.ok(html.includes(`<h2>${section.heading}</h2>`));
      assert.ok(html.includes(section.body.replaceAll("&", "&amp;")));
    }
  }
});

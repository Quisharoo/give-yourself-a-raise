import Link from "next/link";
import { Fragment } from "react";

import type { LegalDocument } from "@/lib/legal/documents";

export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-12 sm:px-6">
      <article className="shell-panel space-y-5 leading-7 text-[var(--muted)] [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[var(--foreground)]">
        <p className="eyebrow">Give Yourself a Raise</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-[var(--foreground)]">
          {document.title}
        </h1>
        <p className="text-sm">Last updated: {document.updated}</p>
        {document.sections.map((section, index) => (
          <Fragment key={section.heading ?? index}>
            {section.heading ? <h2>{section.heading}</h2> : null}
            <p>{section.body}</p>
          </Fragment>
        ))}
        <p><Link className="underline" href="/">Return to the app</Link></p>
      </article>
    </main>
  );
}

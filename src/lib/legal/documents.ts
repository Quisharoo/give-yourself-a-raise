// The one owner of the privacy policy and terms of service text.
// The app routes (/privacy, /terms) render these, and the GitHub Pages copies
// in site/ are generated from them by `npm run legal:site`.

export type LegalSection = {
  heading?: string;
  body: string;
};

export type LegalDocument = {
  slug: "privacy" | "terms";
  title: string;
  updated: string;
  sections: LegalSection[];
};

export const PRIVACY_POLICY: LegalDocument = {
  slug: "privacy",
  title: "Privacy Policy",
  updated: "November 13, 2026",
  sections: [
    {
      body:
        "Give Yourself a Raise lets you connect a bank account through Enable Banking and ask for " +
        "read-only spending analysis in the web app or ChatGPT.",
    },
    {
      heading: "Data we use",
      body:
        "We retrieve balances and transactions you explicitly authorise. Clerk supplies your account " +
        "identity. Enable Banking supplies regulated bank connectivity. ChatGPT receives only the " +
        "result of the tool you choose to run.",
    },
    {
      heading: "Storage and security",
      body:
        "The Enable Banking session identifier is encrypted with AES-256-GCM before it is stored and " +
        "is bound to your Clerk user ID. Raw bank transactions are fetched on demand; this service does " +
        "not persist them in its application database. We retain your classification rules, one-off labels, " +
        "and opaque references with hashed identity evidence so labels can survive bank reconnects. " +
        "Separately authorized classification tools change labels only.",
    },
    {
      heading: "Sharing",
      body:
        "Bank data is not sold or used for advertising. It is processed by Enable Banking, this " +
        "service, and ChatGPT only when needed to answer an authorised request.",
    },
    {
      heading: "Deletion and revocation",
      body:
        "Disconnecting revokes the Enable Banking session and deletes the stored encrypted connection. " +
        "You can also revoke ChatGPT access from your Clerk account or ChatGPT settings.",
    },
    {
      heading: "Contact",
      body: "For privacy or deletion requests, email colmquish@gmail.com.", // public-ok: legal contact
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  slug: "terms",
  title: "Terms of Service",
  updated: "August 9, 2026",
  sections: [
    {
      body:
        "Use the service only with accounts and financial data you are authorised to access. The " +
        "service provides read-only analysis and budgeting support; it is not financial, legal, tax, " +
        "or accounting advice.",
    },
    {
      heading: "Availability",
      body:
        "This is an early-stage service provided on a best-effort basis. It may change or be " +
        "unavailable during maintenance or provider outages.",
    },
    {
      heading: "Your decisions",
      body:
        "You remain responsible for decisions made using the information shown by the service. The " +
        "service is provided as-is without warranties to the extent permitted by law.",
    },
    {
      heading: "Contact",
      body: "For questions, email colmquish@gmail.com.", // public-ok: legal contact
    },
  ],
};

export const LEGAL_DOCUMENTS = [PRIVACY_POLICY, TERMS_OF_SERVICE] as const;

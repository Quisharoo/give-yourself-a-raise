import { TERMS_OF_SERVICE } from "@/lib/legal/documents";

import { LegalPage } from "../legal-page";

export default function TermsPage() {
  return <LegalPage document={TERMS_OF_SERVICE} />;
}

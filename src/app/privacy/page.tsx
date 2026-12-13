import { PRIVACY_POLICY } from "@/lib/legal/documents";

import { LegalPage } from "../legal-page";

export default function PrivacyPage() {
  return <LegalPage document={PRIVACY_POLICY} />;
}

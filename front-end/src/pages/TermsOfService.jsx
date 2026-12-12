import LegalPage from "@/features/legal/LegalPage";
import { TERMS_SECTIONS, TERMS_UPDATED } from "@/features/legal/termsContent";

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      updated={TERMS_UPDATED}
      intro="These terms set the rules for using MicroLend: your account, the wallet and lending pool, loans, and Trust Circles. Please read them before you register."
      sections={TERMS_SECTIONS}
      otherLink={{ to: "/privacy", label: "Privacy Policy" }}
    />
  );
}

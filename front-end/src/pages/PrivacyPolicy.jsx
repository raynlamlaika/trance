import LegalPage from "@/features/legal/LegalPage";
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from "@/features/legal/privacyContent";

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={PRIVACY_UPDATED}
      intro="This policy explains what information MicroLend collects, why we collect it, who can see it, and the choices you have."
      sections={PRIVACY_SECTIONS}
      otherLink={{ to: "/terms", label: "Terms of Service" }}
    />
  );
}

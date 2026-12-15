import { ACCOUNT_TERMS } from "@/features/auth/components/accountTerms";
import { LOAN_TERMS } from "@/features/loan-svc/components/loanTerms";
import { TERMS as CIRCLE_TERMS } from "@/features/circles/components/circleTerms";

export const TERMS_UPDATED = "2026-12-13";
const toParagraphs = (list) => list.map(({ title, text }) => `${title.replace(/^\d+\.\s*/, "")}: ${text}`);

export const TERMS_SECTIONS = [
  { id: "acceptance", title: "1. Acceptance",
    paragraphs: ["By creating an account or using MicroLend you agree to these Terms and to our Privacy Policy. If you do not agree, do not use the service."] },
  { id: "virtual-currency", title: "2. Virtual currency",
    paragraphs: ["MicroLend is a student project. All balances, contributions, loans and payouts use MLC, a virtual currency. MLC has no monetary value and cannot be exchanged for real money."] },
  { id: "accounts", title: "3. Your account and acceptable use", items: toParagraphs(ACCOUNT_TERMS.slice(0, 3)) },
  { id: "wallet-pool", title: "4. Wallet and lending pool",
    items: [
      "Top-ups add MLC to your wallet. Contributions move MLC from your wallet into the shared pool.",
      "Withdrawals from the pool may be queued until there is enough available cash, and they are settled by an administrator.",
      "Pool funds back member loans, so the available cash can change at any time.",
    ] },
  { id: "loans", title: "5. Loans", items: toParagraphs(LOAN_TERMS) },
  { id: "circles", title: "6. Trust Circles", items: toParagraphs(CIRCLE_TERMS) },
  { id: "moderation", title: "7. Moderation and termination",
    paragraphs: ["Administrators may freeze or delete accounts that break these Terms or put other members at risk. Only administrators can delete an account; to close yours, contact the MicroLend team. When an account is deleted, its financial records (contributions, loans, repayments, circle payouts) are kept in anonymized form so that pool and circle balances remain correct for other members."] },
  { id: "availability", title: "8. Availability and liability", items: toParagraphs(ACCOUNT_TERMS.slice(5)),
    paragraphs: ["The service is provided “as is”, without warranties. MicroLend is not liable for losses caused by other members’ failure to contribute or repay."] },
  { id: "changes", title: "9. Changes and contact",
    paragraphs: ["We may update these Terms, and the date at the top of this page shows the latest version. For questions, contact microlendteam@gmail.com ."] },
];
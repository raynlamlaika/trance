export const PRIVACY_UPDATED = "2026-12-13";

export const PRIVACY_SECTIONS = [
  { id: "who-we-are", title: "1. Who we are",
    paragraphs: ["MicroLend is a community lending platform built as a student project. Members contribute to a shared pool, borrow interest-free, and run Trust Circles. All balances use MLC, a virtual currency with no real-world monetary value."] },
  { id: "data-we-collect", title: "2. Information we collect",
    items: [
      "Account details: username, email address, password (stored only as a secure hash), and optionally phone number, bio and avatar.",
      "GitHub sign-in: if you sign in with GitHub, we receive your GitHub ID, username, avatar and email address.",
      "Financial activity: wallet balance, top-ups, pool contributions, withdrawal requests, loans and repayments (in MLC).",
      "Trust Circle activity: circles you create or join, join requests, contributions, payout order and chat messages.",
      "Social activity: friend requests, friendships and in-app notifications.",
      "Security data: session tokens and email verification codes (stored hashed, with an expiry).",
    ] },
  { id: "how-we-use", title: "3. How we use your information",
    items: [
      "To create and secure your account and keep you signed in.",
      "To run the pool, wallet, loans and Trust Circles, including eligibility checks (e.g. pool membership age and contribution total for loans).",
      "To send verification emails and real-time notifications.",
      "To let administrators moderate accounts (edit, change roles, freeze or delete) and settle queued withdrawals.",
    ],
    paragraphs: ["We do not sell your data, show advertising, or use your data to build profiles for third parties."] },
  { id: "visibility", title: "4. What other users can see",
    paragraphs: ["Your public profile (username, avatar, bio) is visible to other users. Circle members see your membership, payout order and the messages you post in that circle. Your wallet balance and loan details are visible only to you and to administrators."] },
  { id: "cookies", title: "5. Cookies",
    paragraphs: ["We use only strictly necessary cookies: accessToken (your sign-in token, valid for 15 minutes), refreshToken (keeps you signed in, expires after 7 days), and, only while you sign in with GitHub, oauth.state (expires after 10 minutes). All are httpOnly, so page scripts cannot read them. accessToken and refreshToken are SameSite=Strict; oauth.state is SameSite=Lax so that GitHub can return you to MicroLend. We use no analytics, advertising or tracking cookies."] },
  { id: "third-parties", title: "6. Third-party services",
    items: [
      "GitHub, only if you choose to sign in with GitHub.",
      "Google (Gmail SMTP), only to deliver verification emails.",
    ] },
  { id: "retention", title: "7. Retention and account deletion",
    paragraphs: ["When an account is deleted, its username is replaced with an anonymous identifier, and its email, phone, bio, password, sessions, friendships and verification codes are erased. The deletion is propagated to every MicroLend service. Records of financial transactions (contributions, loans, repayments, circle payouts) are kept in anonymized form so that pool and circle balances remain correct for other members."] },
  { id: "your-rights", title: "8. Your rights",
    items: [
      "View and update your profile from the Profile page.",
      "Ask an administrator to delete your account; only administrators can delete accounts.",
      "Contact us to ask what data we hold about you.",
    ] },
  { id: "security", title: "9. Security",
    paragraphs: ["Passwords and verification codes are hashed. Services talk to each other over internal authenticated endpoints, and the app is served over HTTPS. No system is perfectly secure, so please use a strong, unique password."] },
  { id: "contact", title: "10. Changes and contact",
    paragraphs: ["If this policy changes, we will update the date at the top of this page. For questions, contact the MicroLend team at <your-team-email>."] },
];
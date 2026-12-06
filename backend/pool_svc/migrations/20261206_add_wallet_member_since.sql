-- Add the first-contribution date used by Loan eligibility checks.
ALTER TABLE wallets
    ADD COLUMN IF NOT EXISTS member_since TIMESTAMP;

-- Existing contribution rows represent successful contributions. Use each
-- member's earliest one to populate the new column without inventing dates.
UPDATE wallets AS wallet
SET member_since = contribution.first_contributed_at
FROM (
    SELECT user_id, MIN(created_at) AS first_contributed_at
    FROM contributions
    WHERE amount_minor > 0
    GROUP BY user_id
) AS contribution
WHERE wallet.user_id = contribution.user_id
  AND wallet.member_since IS NULL;

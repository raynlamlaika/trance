ALTER TABLE "TrustCircle"
ALTER COLUMN "monthlyAmount" TYPE INTEGER
USING ROUND("monthlyAmount")::INTEGER;

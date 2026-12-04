/*
  Update existing circles before making NumberOfRounds required.
*/

UPDATE "TrustCircle"
SET "NumberOfRounds" = 1
WHERE "NumberOfRounds" IS NULL;

ALTER TABLE "TrustCircle"
ALTER COLUMN "NumberOfRounds" SET NOT NULL;
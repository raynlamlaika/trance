ALTER TYPE "CircleStatus" ADD VALUE 'STARTING';

ALTER TABLE "TrustCircle"
    ADD COLUMN "startedAt" TIMESTAMP(3),
    ADD COLUMN "deletedAt" TIMESTAMP(3),
    ADD COLUMN "cycleTimeDays" INTEGER NOT NULL DEFAULT 30;

ALTER TABLE "CircleMember" ADD COLUMN "username" TEXT;
ALTER TABLE "requestJoinCircle" ADD COLUMN "username" TEXT;

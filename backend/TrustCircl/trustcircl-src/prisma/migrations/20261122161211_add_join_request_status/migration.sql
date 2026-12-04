-- CreateEnum
CREATE TYPE "JoinRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- AlterTable
ALTER TABLE "requestJoinCircle" ADD COLUMN     "status" "JoinRequestStatus" NOT NULL DEFAULT 'PENDING';

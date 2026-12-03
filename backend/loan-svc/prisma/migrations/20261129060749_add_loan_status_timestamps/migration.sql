-- AlterTable
ALTER TABLE "loans" ADD COLUMN     "completed_at" TIMESTAMP(3),
ADD COLUMN     "overdue_since" TIMESTAMP(3);

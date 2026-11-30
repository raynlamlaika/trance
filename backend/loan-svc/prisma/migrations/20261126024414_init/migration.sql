-- CreateEnum
CREATE TYPE "LoanStatus" AS ENUM ('APPROVED', 'REPAYING', 'OVERDUE', 'COMPLETED', 'REJECTED', 'DEFAULTED');

-- CreateTable
CREATE TABLE "loans" (
    "id" UUID NOT NULL,
    "user_id" INTEGER NOT NULL,
    "username" TEXT,
    "amount_minor" INTEGER NOT NULL,
    "installments_count" INTEGER NOT NULL,
    "status" "LoanStatus" NOT NULL,
    "purpose" VARCHAR(255),
    "rejection_reason" VARCHAR(1000),
    "idem_key" VARCHAR(128) NOT NULL,
    "member_since" TIMESTAMP(3),
    "total_contributions_minor" BIGINT,
    "pool_balance_minor" BIGINT,
    "max_amount_minor" BIGINT,
    "approved_at" TIMESTAMP(3),
    "disbursed_at" TIMESTAMP(3),
    "rejected_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "loans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ix_loans_user_created" ON "loans"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "uq_loans_user_idem_key" ON "loans"("user_id", "idem_key");

-- CreateIndex
CREATE UNIQUE INDEX "uq_loans_one_open_per_user" ON "loans"("user_id") WHERE (status = ANY (ARRAY['APPROVED'::"LoanStatus", 'REPAYING'::"LoanStatus", 'OVERDUE'::"LoanStatus",'DEFAULTED'::"LoanStatus"]));

-- AlterTable
ALTER TABLE "loans" ADD COLUMN     "installments_paid" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "next_due_at" TIMESTAMP(3),
ADD COLUMN     "total_paid_minor" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "loan_repayments" (
    "id" UUID NOT NULL,
    "loan_id" UUID NOT NULL,
    "installment_no" INTEGER NOT NULL,
    "amount_minor" INTEGER NOT NULL,
    "idem_key" VARCHAR(128) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "loan_repayments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_loan_repayments_loan_idem_key" ON "loan_repayments"("loan_id", "idem_key");

-- CreateIndex
CREATE UNIQUE INDEX "uq_loan_repayments_loan_installment" ON "loan_repayments"("loan_id", "installment_no");

-- AddForeignKey
ALTER TABLE "loan_repayments" ADD CONSTRAINT "loan_repayments_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

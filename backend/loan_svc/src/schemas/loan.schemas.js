import { z } from "zod";
import { ALLOWED_INSTALLMENTS } from "../config.js";
import { MAX_AMOUNT_MINOR, toMinor, toMajor } from "../lib/money.js";
import { dueAt, installmentAmount } from "../lib/schedule.js";

const idempotencyKey = z.string().trim().min(1).max(128);

const amount = z
    .unknown()
    .transform((value, ctx) => {
        try {
            return toMinor(value);
        }
        catch (error) {
            ctx.addIssue({
                code: "custom",
                message: error.message,
            });
            return z.NEVER;
        }
    })
    .pipe(
        z.number()
        .int()
        .positive("must be greater than 0")
        .max(MAX_AMOUNT_MINOR, `must be at most ${MAX_AMOUNT_MINOR / 100}`),
    );
    
    export const applySchema = z
    .object({
        amount,
        installments: z.union(
            ALLOWED_INSTALLMENTS.map((count) => z.literal(count)),
            { error: `must be one of ${ALLOWED_INSTALLMENTS.join(", ")}` },
        ),
        purpose: z.string().trim().max(255).nullish().transform((value) => value || null),
        idempotency_key: idempotencyKey,
    })
    .refine((input) => input.amount >= input.installments * 100, {
        path: ["amount"],
        error: (issue) => {
            const count = issue.input.installments;
            return `amount must be at least ${count} for ${count} installments`;
        },
    });

export function loanDetailOut(loan, repayments) {
    const paidAt = new Map(
        repayments.map((repayment) => [
            repayment.installmentNo,
            repayment.createdAt,
        ]),
    );

    const schedule = loan.disbursedAt
        ? Array.from({ length: loan.installmentsCount }, (_, installmentNo) => ({
              installment_no: installmentNo,
              amount: toMajor(installmentAmount(loan, installmentNo)),
              due_at: dueAt(loan, installmentNo),
              paid: installmentNo < loan.installmentsPaid,
              paid_at: paidAt.get(installmentNo) ?? null,
          }))
        : [];

    return {
        id: loan.id,
        amount: toMajor(loan.amountMinor),
        installments_count: loan.installmentsCount,
        installments_paid: loan.installmentsPaid,
        total_paid: toMajor(loan.totalPaidMinor),
        status: loan.status,
        schedule,
        repayments: repayments.map((repayment) => ({
            installment_no: repayment.installmentNo,
            amount: toMajor(repayment.amountMinor),
            created_at: repayment.createdAt,
        })),
    };
}

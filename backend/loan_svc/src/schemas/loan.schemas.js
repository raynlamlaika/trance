import { z } from "zod";
import { ALLOWED_INSTALLMENTS } from "../config.js";
import { MAX_AMOUNT_MINOR, toMinor, toMajor } from "../lib/money.js";
import { dueAt, installmentAmount } from "../lib/schedule.js";
import { LoanStatus } from "@prisma/client";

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

export const repaySchema = z.object({
    idempotency_key: idempotencyKey,
});

export const loanIdParams = z.object({
    loanId: z.uuid("must be a valid UUID"),
});

const statusFilter = z
    .string()
    .trim()
    .toUpperCase()
    .pipe(z.enum(LoanStatus))
    .optional();

export const myLoansQuery = z.object({
    status: statusFilter,
    skip: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(20),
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
        ...loanOut(loan),
        schedule,
        repayments: repayments.map((repayment) => ({
        installment_no: repayment.installmentNo,
        amount: toMajor(repayment.amountMinor),
        created_at: repayment.createdAt,
        })),
    }
}

const REPAYABLE_STATUSES = ["REPAYING", "OVERDUE", "DEFAULTED"];

export function loanOut(loan) {
    const canRepay =
        REPAYABLE_STATUSES.includes(loan.status) &&
        loan.installmentsPaid < loan.installmentsCount;

    return {
        id: loan.id,
        user_id: loan.userId,
        username: loan.username,
        amount: toMajor(loan.amountMinor),
        installments_count: loan.installmentsCount,
        installments_paid: loan.installmentsPaid,
        total_paid: toMajor(loan.totalPaidMinor),
        remaining:
            loan.status === "REJECTED"
                ? null
                : toMajor(loan.amountMinor - loan.totalPaidMinor),
        next_installment: canRepay
            ? toMajor(installmentAmount(loan, loan.installmentsPaid))
            : null,
        next_due_at: loan.nextDueAt,
        status: loan.status,
        purpose: loan.purpose,
        rejection_reason: loan.rejectionReason,
        created_at: loan.createdAt,
        approved_at: loan.approvedAt,
        disbursed_at: loan.disbursedAt,
        rejected_at: loan.rejectedAt,
    };
}

export function eligibilityOut(eligibility) {
    return {
        eligible: eligibility.reasons.length === 0,
        reasons: eligibility.reasons,
        max_amount: toMajor(eligibility.maxAmountMinor),
        member_since: eligibility.memberSince,
        membership_days: eligibility.membershipDays,
        total_contributions: toMajor(eligibility.totalContributionsMinor),
        pool_balance: toMajor(eligibility.poolBalanceMinor),
        installment_options: [...ALLOWED_INSTALLMENTS],
    };
}

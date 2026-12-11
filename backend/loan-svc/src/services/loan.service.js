import { LoanStatus } from "@prisma/client";

import { ALLOWED_INSTALLMENTS, config } from "../config.js";
import { HttpError, PoolRefused } from "../lib/errors.js";
import { fmt } from "../lib/money.js";
import { prisma } from "../lib/prisma.js";
import * as pool from "./pool.client.js";
import { daysBetween, dueAt, installmentAmount, isLate, opensAt } from "../lib/schedule.js";
import { loanDetailOut } from "../schemas/loan.schemas.js";
import { notify } from "./notify.client.js";

export const MIN_LOAN_MINOR = Math.min(...ALLOWED_INSTALLMENTS) * 100;

const OPEN_STATUSES = [
    LoanStatus.APPROVED,
    LoanStatus.REPAYING,
    LoanStatus.OVERDUE,
    LoanStatus.DEFAULTED,
];

const ACTIVE_LOAN = "You already have an active loan (one open loan at a time)";

export function maxLoanAmount(totalContributionsMinor, poolBalanceMinor) {
    const byContributions = totalContributionsMinor * config.MAX_CONTRIBUTION_MULTIPLIER;
    const byPool = Math.floor((poolBalanceMinor * config.MAX_POOL_SHARE_PERCENT) / 100,);

    return Math.max(0, Math.min(byContributions, byPool));
}

async function openLoanReason(userId, now) {
    const loan = await prisma.loan.findFirst({
        where: { userId, status: { in: OPEN_STATUSES } },
    });

    if (!loan) return null;
    if (loan.status === LoanStatus.DEFAULTED) {
        return "You have a defaulted loan that must be repaid first";
    }
    if (loan.status === LoanStatus.OVERDUE || isLate(loan.nextDueAt, now)) {
        return "You have an overdue installment; pay it before requesting a new loan";
    }
    return ACTIVE_LOAN;
}

export async function getUserOpenLoan(userId) {
    const loan = await prisma.loan.findFirst({
        where: {
            userId,
            status: { in: OPEN_STATUSES },
        },
        select: {
            id: true,
            status: true,
        },
    });

    return {
        user_id: userId,
        has_open_loan: Boolean(loan),
        loan: loan
            ? {
                  id: loan.id,
                  status: loan.status,
              }
            : null,
    };
}

export async function evaluate(userId, now = new Date()) {
    const [loanReason, member, poolBalanceMinor] = await Promise.all([
        openLoanReason(userId, now),
        pool.getMember(userId),
        pool.getPoolBalance(),
    ]);

    const reasons = [];
    if (loanReason) reasons.push(loanReason);

    const membershipDays = member ? daysBetween(member.memberSince, now) : null;
    const totalContributionsMinor = member?.totalContributionsMinor ?? 0;
    const maxAmountMinor = maxLoanAmount(totalContributionsMinor, poolBalanceMinor);

    if (!member) {
        reasons.push("You are not a pool member yet; make a first contribution to the pool");
    } else {
        if (membershipDays < config.MIN_MEMBERSHIP_DAYS) {
            reasons.push(
                `You must be a pool member for at least ${config.MIN_MEMBERSHIP_DAYS} days (currently ${membershipDays})`,
            );
        }
        if (maxAmountMinor < MIN_LOAN_MINOR) {
            reasons.push(
                `Your maximum loan amount (${fmt(maxAmountMinor)}) is below the minimum of ${fmt(MIN_LOAN_MINOR)}`,
            );
        }
    }

    return {
        reasons,
        maxAmountMinor,
        memberSince: member?.memberSince ?? null,
        membershipDays,
        totalContributionsMinor,
        poolBalanceMinor,
    };
}

const DUPLICATE_KEY = "Duplicate idempotency key: this request was already processed";

async function finishDisbursement(loan) {
    try {
        await pool.disburse(loan.userId, loan.amountMinor, loan.id, loan.username);
    } catch (error) {
        if (!(error instanceof PoolRefused)) {
            throw error;
        }

        const rejectedLoan = await prisma.loan.update({
            where: { id: loan.id },
            data: {
                status: LoanStatus.REJECTED,
                rejectedAt: new Date(),
                rejectionReason:
                    `Disbursement refused by the pool: ${error.reason}`.slice(0, 1000),
            },
        });

        await notify(
            loan.userId,
            "LOAN_REJECTED",
            "Loan request rejected",
            `Your request was rejected: ${rejectedLoan.rejectionReason}`,
            `/loans/${loan.id}`,
        );

        return rejectedLoan;
    }

    const disbursedAt = new Date();

    const disbursedLoan = await prisma.loan.update({
        where: { id: loan.id },
        data: {
            status: LoanStatus.REPAYING,
            disbursedAt,
            nextDueAt: dueAt({ ...loan, disbursedAt }, 0),
        },
    });

    await notify(
        loan.userId,
        "LOAN_APPROVED",
        "Loan approved",
        `Your interest-free loan of ${fmt(loan.amountMinor)} was approved and disbursed.`,
        `/loans/${loan.id}`,
    );

    return disbursedLoan;
}

export async function apply(userId, username, input) {
    const uniqueKey = {
        userId_idemKey: {
            userId,
            idemKey: input.idempotency_key,
        },
    };

    const existingLoan = await prisma.loan.findUnique({
        where: uniqueKey,
    });

    if (existingLoan) {
        if (existingLoan.status === LoanStatus.APPROVED) {
            return finishDisbursement(existingLoan);
        }

        throw new HttpError(409, DUPLICATE_KEY);
    }

    const eligibility = await evaluate(userId);
    const reasons = [...eligibility.reasons];

    if (
        eligibility.memberSince &&
        eligibility.maxAmountMinor >= MIN_LOAN_MINOR &&
        input.amount > eligibility.maxAmountMinor
    ) {
        reasons.push(
            `Requested ${fmt(input.amount)} exceeds your maximum of ${fmt(eligibility.maxAmountMinor)} ` +
            `(${config.MAX_CONTRIBUTION_MULTIPLIER}x your contributions of ${fmt(eligibility.totalContributionsMinor)}, ` +
            `capped at ${config.MAX_POOL_SHARE_PERCENT}% of the pool balance of ${fmt(eligibility.poolBalanceMinor)})`,
        );
    }

    const now = new Date();
    const rejected = reasons.length > 0;

    const loan = await prisma.loan.create({
        data: {
            userId,
            username: username || null,
            amountMinor: input.amount,
            installmentsCount: input.installments,
            purpose: input.purpose,
            idemKey: input.idempotency_key,
            memberSince: eligibility.memberSince,
            totalContributionsMinor: BigInt(eligibility.totalContributionsMinor),
            poolBalanceMinor: BigInt(eligibility.poolBalanceMinor),
            maxAmountMinor: BigInt(eligibility.maxAmountMinor),
            ...(rejected
                ? {
                    status: LoanStatus.REJECTED,
                    rejectedAt: now,
                    rejectionReason: reasons.join("; ").slice(0, 1000),
                }
                : {
                    status: LoanStatus.APPROVED,
                    approvedAt: now,
                }),
        },
    });

    if (rejected) {
        await notify(
            userId,
            "LOAN_REJECTED",
            "Loan request rejected",
            `Your request was rejected: ${loan.rejectionReason}`,
            `/loans/${loan.id}`,
        );

        return loan;
    }

    return finishDisbursement(loan);
}

const REPAYABLE_STATUSES = [
    LoanStatus.REPAYING,
    LoanStatus.OVERDUE,
    LoanStatus.DEFAULTED,
];

export async function repay(loanId, userId, idempotencyKey) {
    const loan = await prisma.loan.findFirst({
        where: { id: loanId, userId },
    });

    if (!loan) {
        throw new HttpError(404, "Loan not found");
    }

    if (!REPAYABLE_STATUSES.includes(loan.status)) {
        throw new HttpError(409, `Loan is ${loan.status}; nothing to repay`);
    }

    const duplicate = await prisma.loanRepayment.findUnique({
        where: {
            loanId_idemKey: {
                loanId,
                idemKey: idempotencyKey,
            },
        },
    });

    if (duplicate) {
        throw new HttpError(409, DUPLICATE_KEY);
    }

    const installmentNo = loan.installmentsPaid;
    const now = new Date();

    if (now < opensAt(loan, installmentNo)) {
        throw new HttpError(409, "This installment cannot be paid yet");
    }

    const amountMinor = installmentAmount(loan, installmentNo);

    await pool.repay(loan.userId, amountMinor, loan.id, installmentNo, loan.username);

    const updatedLoan = await prisma.$transaction(async (tx) => {
        const currentLoan = await tx.loan.findUnique({
            where: { id: loan.id },
        });

        if (!currentLoan || currentLoan.installmentsPaid !== installmentNo) {
            throw new HttpError(409, "This installment has already been processed");
        }

        await tx.loanRepayment.create({
            data: {
                loanId: loan.id,
                installmentNo,
                amountMinor,
                idemKey: idempotencyKey,
            },
        });

        const installmentsPaid = installmentNo + 1;
        const completed = installmentsPaid === currentLoan.installmentsCount;

        let status = currentLoan.status;
        let nextDueAt = null;
        let overdueSince = currentLoan.overdueSince;
        let completedAt = null;

        if (completed) {
            status = LoanStatus.COMPLETED;
            overdueSince = null;
            completedAt = now;
        } else {
            nextDueAt = dueAt(currentLoan, installmentsPaid);

            if (currentLoan.status !== LoanStatus.DEFAULTED) {
                if (isLate(nextDueAt, now)) {
                    status = LoanStatus.OVERDUE;
                    overdueSince = nextDueAt;
                } else {
                    status = LoanStatus.REPAYING;
                    overdueSince = null;
                }
            }
        }

        return tx.loan.update({
            where: { id: currentLoan.id },
            data: {
                installmentsPaid,
                totalPaidMinor: { increment: amountMinor },
                status,
                nextDueAt,
                overdueSince,
                completedAt,
            },
        });
    });

    if (updatedLoan.status === LoanStatus.COMPLETED) {
        await notify(
            updatedLoan.userId,
            "LOAN_COMPLETED",
            "Loan fully repaid",
            `You repaid your loan of ${fmt(updatedLoan.amountMinor)} in full.`,
            `/loans/${updatedLoan.id}`,
        );
    } else {
        await notify(
            updatedLoan.userId,
            "LOAN_REPAYMENT",
            "Installment paid",
            `Installment ${installmentNo + 1}/${updatedLoan.installmentsCount} of ${fmt(amountMinor)} was received.`,
            `/loans/${updatedLoan.id}`,
        );
    }

    return updatedLoan;
}

export async function getLoanDetail(loanId, userId) {
    const loan = await prisma.loan.findFirst({
        where: { id: loanId, userId },
    });

    if (!loan) {
        throw new HttpError(404, "Loan not found");
    }

    const repayments = await prisma.loanRepayment.findMany({
        where: { loanId: loan.id },
        orderBy: { installmentNo: "asc" },
    });

    return loanDetailOut(loan, repayments);
}

export async function listLoans(userId, { status, skip, limit }) {
    return prisma.loan.findMany({
        where: {
            userId,
            ...(status ? { status } : {}),
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
    });
}
import { LoanStatus } from "@prisma/client";

import { ALLOWED_INSTALLMENTS, config } from "../config.js";
import { HttpError, PoolRefused } from "../lib/errors.js";
import { fmt } from "../lib/money.js";
import { prisma } from "../lib/prisma.js";
import { daysBetween, dueAt, isLate } from "../lib/schedule.js";
import * as pool from "./pool.client.js";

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
        await pool.disburse(loan.userId, loan.amountMinor, loan.id);
    } catch (error) {
        if (!(error instanceof PoolRefused)) {
            throw error;
        }

        return prisma.loan.update({
            where: { id: loan.id },
            data: {
                status: LoanStatus.REJECTED,
                rejectedAt: new Date(),
                rejectionReason:
                    `Disbursement refused by the pool: ${error.reason}`.slice(0, 1000),
            },
        });
    }

    const disbursedAt = new Date();

    return prisma.loan.update({
        where: { id: loan.id },
        data: {
            status: LoanStatus.REPAYING,
            disbursedAt,
            nextDueAt: dueAt({ ...loan, disbursedAt }, 0),
        },
    });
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

    if (rejected) return loan;

    return finishDisbursement(loan);
}
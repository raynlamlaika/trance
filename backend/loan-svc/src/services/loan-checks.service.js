import { LoanStatus } from "@prisma/client";
import { config } from "../config.js";
import { fmt } from "../lib/money.js";
import { prisma } from "../lib/prisma.js";
import { getActiveAdminIds } from "./auth.client.js";
import { notify } from "./notify.client.js";
import { logger } from "../lib/logger.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function runLoanChecks(now = new Date()) {
    let overdue = 0;
    let defaulted = 0;

    const dueLoans = await prisma.loan.findMany({
        where: {
            status: LoanStatus.REPAYING,
            nextDueAt: { lt: now },
        },
    });

    for (const loan of dueLoans) {
        const changed = await prisma.loan.updateMany({
            where: {
                id: loan.id,
                status: LoanStatus.REPAYING,
                nextDueAt: { lt: now },
            },
            data: {
                status: LoanStatus.OVERDUE,
                overdueSince: loan.nextDueAt,
            },
        });

        if (changed.count !== 1) continue;

        overdue += 1;

        await notify(
            loan.userId,
            "LOAN_OVERDUE",
            "Installment overdue",
            "An installment is overdue. Repay it before requesting another loan.",
            `/loans/${loan.id}`,
        );
    }

    const defaultCutoff = new Date(
        now.getTime() - config.DEFAULT_AFTER_DAYS * DAY_MS,
    );

    const overdueLoans = await prisma.loan.findMany({
        where: {
            status: LoanStatus.OVERDUE,
            overdueSince: { lte: defaultCutoff },
        },
    });

    const defaultedLoans = [];

    for (const loan of overdueLoans) {
        const changed = await prisma.loan.updateMany({
            where: {
                id: loan.id,
                status: LoanStatus.OVERDUE,
                overdueSince: { lte: defaultCutoff },
            },
            data: {
                status: LoanStatus.DEFAULTED,
            },
        });

        if (changed.count !== 1) continue;

        defaulted += 1;
        defaultedLoans.push(loan);

        await notify(
            loan.userId,
            "LOAN_DEFAULTED",
            "Loan defaulted",
            `Your loan is defaulted because an installment has been overdue for ${config.DEFAULT_AFTER_DAYS} days. Outstanding: ${fmt(loan.amountMinor - loan.totalPaidMinor)}.`,
            `/loans/${loan.id}`,
        );
    }

    let adminIds = [];

    if (defaultedLoans.length > 0) {
        try {
            adminIds = await getActiveAdminIds();
        } catch (error) {
            logger.warn(
                { err: error },
                "Could not get admins for default notifications",
            );
        }
    }

    if (defaultedLoans.length > 0 && adminIds.length === 0) {
        logger.warn("No active admins found for default notifications");
    }

    for (const loan of defaultedLoans) {
        for (const adminId of adminIds) {
            await notify(
                adminId,
                "LOAN_DEFAULTED_ADMIN",
                "Loan default needs review",
                `Loan ${loan.id} defaulted. Borrower: ${loan.username || `user ${loan.userId}`}. Outstanding: ${fmt(loan.amountMinor - loan.totalPaidMinor)}.`,
                "/admin/users",
            );
        }
    }

    return { overdue, defaulted };
}
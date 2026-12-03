function addMonths(date, months) {
    const totalMonth = date.getUTCMonth() + months;
    const year = date.getUTCFullYear() + Math.floor(totalMonth / 12);
    const month = ((totalMonth % 12) + 12) % 12;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.min(date.getUTCDate(), lastDay);

    return new Date(Date.UTC(
        year,
        month,
        day,
        date.getUTCHours(),
        date.getUTCMinutes(),
        date.getUTCSeconds(),
        date.getUTCMilliseconds(),
    ));
}

function requireDisbursedAt(loan) {
    if (!loan.disbursedAt) {
        throw new Error("Loan has not been disbursed");
    }

    return loan.disbursedAt;
}

export function installmentAmount(loan, n) {
    const base = Math.floor(loan.amountMinor / loan.installmentsCount);
    const remainder = loan.amountMinor % loan.installmentsCount;

    return base + (n === loan.installmentsCount - 1 ? remainder : 0);
}

export function dueAt(loan, n) {
    const disbursedAt = requireDisbursedAt(loan);
    const date = addMonths(disbursedAt, n + 1);

    return new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        23,
        59,
        59,
    ));
}

export function opensAt(loan, n) {
    if (n === 0) {
        return requireDisbursedAt(loan);
    }

    return new Date(dueAt(loan, n - 1).getTime() + 1000);
}

export function isLate(deadline, now) {
    return deadline !== null && now.getTime() > deadline.getTime();
}

const DAY_MS = 86_400_000;

export function daysBetween(from, to) {
    return Math.max(
        0,
        Math.floor((to.getTime() - from.getTime()) / DAY_MS),
    );
}
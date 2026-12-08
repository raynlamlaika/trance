import { prisma } from "../lib/prisma.js";

export async function deleteUserData(userId) {
    const result = await prisma.loan.updateMany({
        where: { userId },
        data: { username: `MicroLendUser_${userId}` },
    });

    return { updated: result.count };
}
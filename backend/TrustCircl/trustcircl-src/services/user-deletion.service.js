import prisma from '../lib/prisma.js';

export async function deleteUserData(userId) {
  const username = `MicroLendUser_${userId}`;
  const results = await prisma.$transaction([
    prisma.circleMessage.updateMany({ where: { senderId: userId }, data: { senderName: username } }),
    prisma.circleMember.updateMany({ where: { userId }, data: { username } }),
    prisma.requestJoinCircle.updateMany({ where: { userId }, data: { username } }),
  ]);

  return { updated: results.reduce((total, result) => total + result.count, 0) };
}

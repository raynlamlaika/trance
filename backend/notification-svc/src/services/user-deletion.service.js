import prisma from '../db/client.js';

export async function deleteUserData(userId) {
  const username = `MicroLendUser_${userId}`;
  // Chat notifications store the author in the title and link it by sender ID.
  const updated = await prisma.$executeRaw`
    UPDATE notifications
    SET title = regexp_replace(title, '^Message from ".*?" in "', ${`Message from "${username}" in "`})
    WHERE sender_id = ${userId} AND type = 'CIRCLE_MESSAGE'
  `;

  return { updated };
}

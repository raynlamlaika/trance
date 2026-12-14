import { prisma } from '../lib/prisma.js';


export async function getPublicProfile(req, res) {
  const { username } = req.params;

  try {
    const user = await prisma.users.findUnique({
      where: {
        username
      },
      select: {
        id: true,
        username: true,
        bio: true,
        next_surf: true,
        avatar_url: true,
        created_at: true,
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching public profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getUserModerationInfo(req, res) {
  const userId = Number(req.params.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }

  try {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { role: true, status: true,
         email: true, phone: true},
    }); 

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(user);
  } catch (error) {
    console.error('Error fetching user moderation info:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function searchUsers(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  if (query.length < 2) {
    return res.json([]);
  }

  try {
    const users = await prisma.users.findMany({
      where: {
        username: {
          startsWith: query,
          mode: 'insensitive'
        }
      },
      select: {
        id: true,
        username: true,
        avatar_url: true
      },
      orderBy: {
        username: 'asc'
      },
      take: 6
    });

    return res.json(users);
  } catch (error) {
    console.error('Error searching users:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getFrozenUsers(req, res) {
  try {
    const users = await prisma.users.findMany({
      where: { status: 'frozen' },
      select: {
        id: true,
        username: true,
        avatar_url: true,
      },
      orderBy: { username: 'asc' },
    });
    return res.json(users);
  } catch (error) {
    console.error('Error fetching frozen users:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function getActiveAdminIds() {
  const admins = await prisma.users.findMany({
    where: { role: "admin", status: "active" },
    select: { id: true },
  });

  return admins.map((admin) => admin.id);
}

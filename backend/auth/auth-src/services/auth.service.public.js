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
        email: true,
        bio: true,
        next_surf: true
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

import { randomBytes } from 'node:crypto';
import { mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { prisma } from '../lib/prisma.js';

const avatarDirectory = path.resolve(process.cwd(), 'uploads/avatars');
const avatarUrlPrefix = '/uploads/avatars/';
const avatarUserSelect = {
  id: true,
  username: true,
  email: true,
  phone: true,
  bio: true,
  next_surf: true,
  role: true,
  avatar_url: true,
};

async function deleteAvatarFile(avatarUrl) {
  if (typeof avatarUrl !== 'string') {
    return;
  }

  let filename;
  try {
    filename = new URL(avatarUrl, 'http://localhost').pathname
      .slice(avatarUrlPrefix.length);
  } catch {
    return;
  }

  if (!/^\d+-[a-f0-9]{32}\.webp$/.test(filename)) {
    return;
  }

  await unlink(path.join(avatarDirectory, filename)).catch((error) => {
    if (error.code !== 'ENOENT') {
      console.error('Unable to delete previous avatar:', error);
    }
  });
}

export async function setAvatar(req, res) {
  if (!req.file?.buffer) {
    return res.status(400).json({ message: 'An avatar image is required' });
  }

  try {
    const existingUser = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: { id: true, avatar_url: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    await mkdir(avatarDirectory, { recursive: true });
    const filename = `${existingUser.id}-${randomBytes(16).toString('hex')}.webp`;
    const filePath = path.join(avatarDirectory, filename);
    const publicPath = `${avatarUrlPrefix}${filename}`;

    await sharp(req.file.buffer)
      .rotate()
      .resize(256, 256, { fit: 'cover' })
      .webp({ quality: 85 })
      .toFile(filePath);

    try {
      const updatedUser = await prisma.users.update({
        where: { id: existingUser.id },
        data: { avatar_url: publicPath },
        select: avatarUserSelect,
      });

      await deleteAvatarFile(existingUser.avatar_url);
      return res.status(200).json(updatedUser);
    } catch (error) {
      await unlink(filePath).catch(() => {});
      throw error;
    }
  } catch (error) {
    if (/Input buffer|unsupported image format|corrupt/i.test(error.message || '')) {
      return res.status(400).json({ message: 'The uploaded file is not a valid image' });
    }

    console.error('Unable to update avatar:', error);
    return res.status(500).json({ message: 'Unable to update avatar' });
  }
}

export async function removeAvatar(req, res) {
  try {
    const existingUser = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: { id: true, avatar_url: true },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updatedUser = await prisma.users.update({
      where: { id: existingUser.id },
      data: { avatar_url: null },
      select: avatarUserSelect,
    });
    await deleteAvatarFile(existingUser.avatar_url);

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Unable to remove avatar:', error);
    return res.status(500).json({ message: 'Unable to remove avatar' });
  }
}
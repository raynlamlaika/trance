import { prisma } from '../lib/prisma.js';
import { closeFriendConversation } from './friend-chat-socket.service.js';

function friendRequestConflict(message) {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

function findRelationship(userId1, userId2, db = prisma) {
  return db.friendships.findFirst({
    where: {
      OR: [
        { requester_id: userId1, addressee_id: userId2 },
        { requester_id: userId2, addressee_id: userId1 }
      ]
    }
  });
}

async function reuseRelationship(db, relationship, senderId, receiverId) {
  if (relationship.status === 'ACCEPTED') {
    throw friendRequestConflict('You are already friends');
  }

  if (relationship.status === 'PENDING') {
    if (relationship.requester_id === senderId) {
      return relationship;
    }

    throw friendRequestConflict('This user has already sent you a friend request');
  }

  return db.friendships.update({
    where: { id: relationship.id },
    data: {
      requester_id: senderId,
      addressee_id: receiverId,
      status: 'PENDING'
    }
  });
}

export function getFriends(userId) {
  return prisma.friendships.findMany({
    where: {
      OR: [
        { requester_id: userId, status: 'ACCEPTED' },
        { addressee_id: userId, status: 'ACCEPTED' }
      ]
    }
  });
}

export async function sendFriendRequest(senderId, receiverId) {
  if (senderId === receiverId) {
    throw new Error('You cannot send a friend request to yourself');
  }

  return prisma.$transaction(async (tx) => {
    // Both directions must acquire the same lock before reading the pair.
    const low = Math.min(senderId, receiverId);
    const high = Math.max(senderId, receiverId);
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(${low}::int, ${high}::int)`;

    const existing = await findRelationship(senderId, receiverId, tx);
    if (existing) {
      return reuseRelationship(tx, existing, senderId, receiverId);
    }

    return tx.friendships.create({
      data: {
        requester_id: senderId,
        addressee_id: receiverId,
        status: 'PENDING'
      }
    });
  });
}

export async function acceptFriendRequest(userId, requestId) {
  const request = await prisma.friendships.findUnique({
    where: { id: requestId }
  });

  if (!request || request.addressee_id !== userId || request.status !== 'PENDING') {
    throw new Error('Friend request not found');
  }

  return prisma.friendships.update({
    where: { id: requestId },
    data: { status: 'ACCEPTED' }
  });
}

export async function rejectFriendRequest(userId, requestId) {
  const request = await prisma.friendships.findUnique({
    where: { id: requestId }
  });

  if (!request || request.addressee_id !== userId || request.status !== 'PENDING') {
    throw new Error('Friend request not found');
  }

  return prisma.friendships.update({
    where: { id: requestId },
    data: { status: 'REJECTED' }
  });
}

export async function removeFriend(userId, friendId) {
  const relationship = await findRelationship(userId, friendId);
  if (!relationship || relationship.status !== 'ACCEPTED') {
    const error = new Error('Friendship not found');
    error.statusCode = 404;
    throw error;
  }

  const updated = await prisma.friendships.update({
    where: { id: relationship.id },
    data: { status: 'REJECTED' }
  });
  closeFriendConversation(updated.id);
  return updated;
}

export function getFriendRequests(userId) {
  return prisma.friendships.findMany({
    where: {
      addressee_id: userId,
      status: 'PENDING'
    }
  });
}


export function getFriendsListRequested(userId) {
  return prisma.friendships.findMany({
    where: {
      addressee_id: userId,
      status: 'PENDING'
    },
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      requester_id: true,
      addressee_id: true,
      status: true,
      created_at: true,
      requester: {
        select: {
          id: true,
          username: true,
          avatar_url: true
        }
      }
    }
  });
}

export async function getFriendsList(userId) {
  const friendships = await prisma.friendships.findMany({
    where: {
      OR: [
        { requester_id: userId, status: 'ACCEPTED' },
        { addressee_id: userId, status: 'ACCEPTED' }
      ]
    },
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      requester_id: true,
      addressee_id: true,
      status: true,
      created_at: true,
      requester: {
        select: {
          id: true,
          username: true,
          avatar_url: true
        }
      },
      addressee: {
        select: {
          id: true,
          username: true,
          avatar_url: true
        }
      }
    }
  });

  return friendships.map((friendship) =>
    friendship.requester_id === userId ? friendship.addressee : friendship.requester
  );
}

export function getFriendStatus(userId, friendId) {
  return prisma.friendships.findFirst({
    where: {
      OR: [
        { requester_id: userId, addressee_id: friendId },
        { requester_id: friendId, addressee_id: userId }
      ]
    },
    select: {
      status: true
    }
  });
}

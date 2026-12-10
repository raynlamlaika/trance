import { link } from "fs";
import { randomInt } from 'node:crypto';
import prisma from "../lib/prisma.js";
import { start } from "node:repl";
import { notifyUser } from './notifications.js';
import { lockCircle } from '../lib/lockCircle.js';
import { broadcastCircleChange } from './circleChat.js';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 chars, no 0 O 1 I L
const CODE_LENGTH = 8;
const MIN_CONTRIBUTION = 100;
const MAX_CONTRIBUTION = 10_000;

export const generateJoinCode = () =>
  Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

function notifyCircleOwner(circle, type, title, body) {
  return notifyUser(circle.creatorId, {
    type,
    title,
    body,
    link: type === 'CIRCLE_CREATED' ? '/circles/circles' : `/circles/chats?circleId=${circle.id}`,
  }).catch((error) => console.error('Could not send circle lifecycle notification', { circleId: circle.id, type, error }));
}

async function schedulerMemberName({ userId, username }) {
  if (username) return username;
  const authUrl = process.env.AUTH_BASE_URL || 'http://localhost:3000';
  const response = await fetch(new URL('/auth/api/getnames', authUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: userId }),
    signal: AbortSignal.timeout(5000),
  });
  const profile = await response.json().catch(() => ({}));
  if (!response.ok || typeof profile.name !== 'string' || !profile.name.trim()) {
    throw new Error(`Could not resolve the username for member ${userId}`);
  }
  return profile.name;
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

async function deleteCircleMember(tx, circleId, userId) {
  const result = await tx.circleMember.deleteMany({ where: { circleId, userId } });
  if (!result.count) throw httpError(404, 'Member not found in this trust circle');

  await tx.requestJoinCircle.deleteMany({
    where: { circleId, userId, status: 'ACCEPTED' },
  });
}

const trustCircleService = {
  async createTrustCircle(user, payload) {
    const { name, maxMembers, monthlyAmount: contribution } = payload;
    const monthlyAmount = typeof contribution === 'string' ? Number(contribution) : contribution;
    if (!Number.isFinite(monthlyAmount) || monthlyAmount < MIN_CONTRIBUTION || monthlyAmount > MAX_CONTRIBUTION) {
      throw new Error('Contribution amount must be between 100 and 10,000 MLC');
    }
    const startDate = new Date(payload.startDate);
    const cycleTimeDays = payload.cycleTimeDays ?? 30;
    if (!Number.isInteger(cycleTimeDays) || cycleTimeDays < 1 || cycleTimeDays > 365) {
      throw new Error('Payment period must be between 1 and 365 days');
    }
    console.log("YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY",payload);
    console.log('Creating trust circle with name:', name, 'monthlyAmount:', monthlyAmount, 'maxMembers:', maxMembers, 'startDate:', startDate, 'by user:', user);
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const joinCode = generateJoinCode();
        try {
          const trustCircle = await prisma.trustCircle.create({
            data: {
              name: name.trim(),
              monthlyAmount,
              maxMembers,
              startDate,
              cycleTimeDays,
              creatorId: user.id,
              joinCode,
              NumberOfRounds: payload.NumberOfRounds || 3, // default to 3 rounds if not provided
              members: { create: { userId: user.id, username: user.username } },
            },
            include: { members: true },
          });

          await notifyCircleOwner(trustCircle, 'CIRCLE_CREATED', 'The circle has been created', `"${trustCircle.name}" is ready to share.`);
          return { id: trustCircle.id, joinCode: trustCircle.joinCode };
        } catch (err) {
          throw err; // let the error handler deal with it
        }
      } catch (err) {
        const isCodeCollision = err.code === 'P2002' && err.meta?.target?.includes('joinCode');
        if (!isCodeCollision) throw err;   // other errors go to the error handler
      }
    }
    throw httpError(500, 'Could not generate a unique join code');
  },
  
  // async joinRequest(user, payload) {
  //   try{
  //     const { joinCode } = payload;
  //     console.log('Join request for trust circle with mYYYYYYYYYYYYYYYYYYYYY code',joinCode, 'by user', user,  'this sithe pay ', payload);
  //     const trustCircle = await prisma.trustCircle.findUnique({
  //       where: { joinCode: joinCode },
  //        include: {
  //         members: true,
  //         requests: true
  //       }
  //     });
  //     if (!trustCircle) {
  //       throw new Error('Trust circle not found');
  //     }
  //     if (trustCircle.members.some(member => member.userId === user.id)) {
  //       throw new Error('User is already a member of this trust circle');
  //     }
  //     if (trustCircle.members.length >= trustCircle.maxMembers) {
  //       throw new Error('Trust circle is full');
  //     }
  //     if (trustCircle.startDate <= new Date()) {
  //       throw new Error('Trust circle has already started');
  //     }
  //     console.log('Trust circle found:', trustCircle);
  //     const result = await prisma.trustCircleMember.create({
  //       data: {
  //         trustCircleId: trustCircle.id,
  //         userId: user.id,
  //         status: 'PENDING'
  //       }
  //     });
  //     return {
  //       success: true,
  //       message: 'Join request sent',
  //       data: {
  //         user,
  //         trustCircleId: trustCircle.id,
  //         payload
  //       }
  //     };
  //   }
  //   catch(err) {
  //     return {
  //       success: false,
  //       message: 'Failed to send join request',
  //       error: err.message,
  //       data: {
  //         user,
  //         trustCircleId,
  //         payload
  //       }
  //     };
  //   }
  // },

  async joinRequest(user, payload) {
    const { joinCode } = payload;

    if (typeof joinCode !== 'string' || !joinCode.trim()) {
      throw new Error('Join code is required');
    }

    const code = joinCode.trim().toUpperCase();
    const { trustCircle, result } = await prisma.$transaction(async (tx) => {
      const match = await tx.trustCircle.findUnique({
        where: { joinCode: code },
        select: { id: true },
      });
      if (!match) throw new Error('Trust circle not found');

      await lockCircle(tx, match.id);
      const trustCircle = await tx.trustCircle.findUnique({
        where: { id: match.id },
        include: {
          members: { select: { userId: true } },
          requests: { where: { userId: user.id }, select: { id: true } },
        },
      });
      if (trustCircle.status !== 'OPEN') throw new Error('Trust circle is not open');
      if (trustCircle.members.some((member) => member.userId === user.id)) {
        throw new Error('User is already a member');
      }
      if (trustCircle.requests.length) throw new Error('You already requested to join');
      if (trustCircle.maxMembers !== null && trustCircle.members.length >= trustCircle.maxMembers) {
        throw new Error('Trust circle is full');
      }

      const result = await tx.requestJoinCircle.create({
        data: {
          circleId: trustCircle.id,
          userId: user.id,
          username: user.username,
        },
      });
      return { trustCircle, result };
    });
    void notifyUser(trustCircle.creatorId, {
      type: 'CIRCLE_JOIN_REQUEST',
      title: 'New circle join request',
      body: `Someone requested to join "${trustCircle.name}".`,
      link: '/circles/requests',
    }).catch((error) => console.error('Could not notify circle owner of join request', error));
    return {
      success: true,
      message: 'Join request sent successfully',
      data: result
    };
  },
  
  async listRequests(user, userId) {
    try{
      console.log('Listing requests for trust circle with id', userId, 'by user', user);

      const requests = await prisma.requestJoinCircle.findMany({
        where: {
          status: 'PENDING',
          circle: {
            creatorId: user.id,
            status: 'OPEN',
          },
        },
        include: {
          circle: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          requestedAt: 'asc',
        },
      });
      console.log('PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP : Requests found:', requests);
      return {
        success: true,
        message: 'Requests listed successfully',
        data: requests
      };
    }
    catch(err){
      return {
        success: false,
        message: 'Failed to list requests',
        error: err.message,
        data: {
          user,
          trustCircleId
        }
      };
    }
  },
  async joinTrustCircle(user, trustCircleId) {
    // const JoinCircle =
    console.log('Joining trust circle', trustCircleId, 'for user', user);

    return {
      success: true,
      message: 'Joined trust circle',
      data: {
        user,
        trustCircleId
      }
    };

  },

  async leaveTrustCircle(user, trustCircleId) {
    const circleId = Number(trustCircleId);
    const circle = await prisma.$transaction(async (tx) => {
      await lockCircle(tx, circleId);
      const circle = await tx.trustCircle.findUnique({ where: { id: circleId } });
      if (!circle || circle.status !== 'OPEN') throw new Error('You can only quit an open circle');
      if (circle.creatorId === user.id) throw new Error('The circle admin cannot quit');
      await deleteCircleMember(tx, circleId, user.id);
      return circle;
    });
    broadcastCircleChange(circleId, user.id);
    const memberName = user.username || `Member #${user.id}`;
    await notifyCircleOwner(circle, 'CIRCLE_MEMBER_LEFT', 'A member left your circle', `${memberName} left "${circle.name}".`);
    return { success: true, message: 'Left trust circle' };
  },

  async removeTrustCircleMember(user, trustCircleId, memberUserId) {
    const circleId = Number(trustCircleId);
    const userId = Number(memberUserId);
    if ([circleId, userId].some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
      throw httpError(400, 'Invalid circle or member ID');
    }

    const circleName = await prisma.$transaction(async (tx) => {
      await lockCircle(tx, circleId);
      const circle = await tx.trustCircle.findUnique({ where: { id: circleId } });
      if (!circle) throw httpError(404, 'Trust circle not found');
      if (circle.creatorId !== Number(user.id)) throw httpError(403, 'Only the circle creator can remove members');
      if (circle.status !== 'OPEN' || circle.startedAt || circle.deletedAt) {
        throw httpError(409, 'Members can only be removed before the circle starts');
      }
      if (circle.creatorId === userId) throw httpError(400, 'The circle creator cannot be removed');

      await deleteCircleMember(tx, circleId, userId);
      return circle.name;
    });

    broadcastCircleChange(circleId, userId);
    await notifyUser(userId, {
      type: 'CIRCLE_MEMBER_REMOVED',
      title: 'Removed from a circle',
      body: `The creator removed you from "${circleName}".`,
      link: '/circles/circles',
    }).catch((error) => console.error('Could not notify removed circle member', { circleId, userId, error }));
    return { success: true, message: 'Member removed from trust circle' };
  },

  async inviteToTrustCircle(user, trustCircleId, payload) {
    return {
      success: true,
      message: 'Invitation sent',
      data: {
        user,
        trustCircleId,
        payload
      }
    };
  },

  // async getTrustCircleMembers(user, trustCircleId) {
  //   try{
  //     console.log('Fetching members for trust circle with id', trustCircleId, 'by user', user);
  //     const members = await prisma.trustCircleMember.findMany({
  //       where: {
  //         trustCircleId: Number(trustCircleId)
  //       },
  //       include: {
  //         user: true
  //       }
  //     });
  //     console.log('Trust circle members are:', members);
      
  //     return {
  //       success: true,
  //       message: 'Trust circle members fetched',
  //       data: members
  //     };
  //   }
  //   catch(err){
  //     console.error('Error fetching trust circle members:', err);
  //     return {
  //       success: false,
  //       message: 'Failed to fetch trust circle members',
  //       error: err.message,
  //       data: {
  //         user,
  //         trustCircleId
  //       }
  //     };
  //   }
  // },

  async getTrustCircleMembers(user, trustCircleId) {
  try {
    console.log(
      'Fetching members for trust circle with id',
      trustCircleId,
      'by user',
      user
    );

    const members = await prisma.circleMember.findMany({
      where: {
        circleId: Number(trustCircleId)
      },
      include: {
        circle: true
      }
    });

    console.log('Trust circle members are:', members);

    return {
      success: true,
      message: 'Trust circle members fetched',
      data: members
    };

  } catch (err) {
    console.error('Error fetching trust circle members:', err);

    return {
      success: false,
      message: 'Failed to fetch trust circle members',
      error: err.message,
      data: {
        user,
        trustCircleId
      }
    };
  }
  },
  async getTrustCircleMemberDetails(user, trustCircleId, memberId) {
    try {
      const result = await prisma.trustCircleMember.findUnique({
        where: {
          trustCircleId_userId: {
            trustCircleId: Number(trustCircleId),
            userId: Number(memberId)
          }
        },
        include: {
          user: true
        }
      });

      if (!result) {
        throw new Error('Member not found in this trust circle');
      }
      console.log('Trust circle memebers is:', result);
      return {
        success: true,
        message: 'Trust circle member details fetched',
        data: result
      };
    }
    catch (err) {
      console.error('Error fetching member details:', err);
      return {
        success: false,
        message: 'Failed to fetch member details',
        error: err.message,
        data: {
          user,
          trustCircleId,
          memberId
        }
      };
    }
  },

  async closeTrustCircle(user, trustCircleId) {
    const circle = await prisma.trustCircle.update({
      where: { id: Number(trustCircleId), creatorId: Number(user.id), status: 'OPEN' },
      data: { status: 'CLOSED', deletedAt: new Date() },
      include: { members: { select: { userId: true } } },
    });
    broadcastCircleChange(circle.id);
    const notification = {
      type: 'CIRCLE_DELETED',
      title: 'Circle deleted',
      link: `/circles/chats?circleId=${circle.id}`,
    };
    await Promise.all(circle.members.map(({ userId }) => notifyUser(userId, {
      ...notification,
      body: userId === circle.creatorId
        ? `"${circle.name}" was deleted.`
        : `You are no longer a member of "${circle.name}" because the circle was deleted.`,
    }).catch((error) => console.error('Could not notify member of deleted circle', { userId, circleId: circle.id, error }))));
    return { success: true, message: 'Trust circle deleted', data: { id: circle.id } };
  },

  async startTrustCircle(user, trustCircleId, { startedAt } = {}) {
    const circleId = Number(trustCircleId);
    const prepared = await prisma.$transaction(async (tx) => {
      await lockCircle(tx, circleId);
      const circle = await tx.trustCircle.findUnique({
        where: { id: circleId },
        include: { members: { orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }] } },
      });
      if (!circle || circle.creatorId !== user.id) throw new Error('Only the circle admin can start it');
      if (circle.status === 'ACTIVE') return circle;
      if (circle.status === 'STARTING') return circle;
      if (circle.status !== 'OPEN') throw new Error('Only open circles can be started');
      if (!circle.maxMembers || circle.maxMembers < 2 || circle.members.length !== circle.maxMembers) {
        throw new Error('All member slots must be filled before starting');
      }
      if (Number(circle.monthlyAmount) < 1) throw new Error('The contribution must be at least 1 MLC');
      const clickedAt = new Date(startedAt);
      if (typeof startedAt !== 'string' || !Number.isFinite(clickedAt.getTime()) ||
          Math.abs(Date.now() - clickedAt.getTime()) > 5 * 60 * 1000) {
        throw new Error('The start time is invalid. Please confirm the start again');
      }
      for (const [index, member] of circle.members.entries()) {
        await tx.circleMember.update({
          where: { id: member.id },
          data: { payoutPosition: index + 1 },
        });
      }
      return {
        ...circle,
        ...await tx.trustCircle.update({
          where: { id: circleId },
          data: { status: 'STARTING', startedAt: clickedAt },
        }),
      };
    });

    if (prepared.status === 'ACTIVE') {
      return { success: true, data: { id: prepared.id, startedAt: prepared.startedAt } };
    }
    broadcastCircleChange(circleId);
    const memberNames = await Promise.all(prepared.members.map(schedulerMemberName));
    const nameById = new Map(prepared.members.map((member, index) => [member.userId, memberNames[index]]));
    const creatorName = nameById.get(prepared.creatorId)
      || await schedulerMemberName({ userId: prepared.creatorId });
    const payload = {
      circle_id: circleId,
      name: prepared.name,
      creator_id: prepared.creatorId,
      creator_name: creatorName,
      data: prepared.members.map(({ userId }, index) => ({
        [userId]: memberNames[index],
      })),
      cycle_time: prepared.cycleTimeDays,
      rounds: prepared.NumberOfRounds || 1,
      amount: Number(prepared.monthlyAmount),
      idempotency_key: `circle:${circleId}:start:${prepared.startedAt.getTime()}`,
    };
    console.log(`The payload is: ${JSON.stringify(payload)}`);

    const schedulerUrl = process.env.TC_SCHEDULER_URL;
    let response;
    try {
      response = await fetch(new URL('/internal/v1/circles', schedulerUrl), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      console.log("YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY(*((((((((((((((((((Ybr")
      throw new Error('The scheduler is unavailable. Retry start to confirm the original request');
    }
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      const reason = typeof failure.detail === 'string' ? `: ${failure.detail}` : '';
      throw new Error(`The scheduler could not confirm the start${reason}`);
    }
    const scheduled = await response.json();
    if (scheduled.id !== circleId || !['active', 'paused', 'completed'].includes(scheduled.status)) {
      throw new Error('The scheduler returned an invalid start confirmation');
    }
    await prisma.trustCircle.updateMany({
      where: { id: circleId, status: 'STARTING' },
      data: { status: 'ACTIVE' },
    });
    broadcastCircleChange(circleId);
    return {
      success: true,
      message: 'Trust circle started',
      data: { id: circleId, startedAt: prepared.startedAt, schedulerStatus: scheduled.status },
    };
  },

  async getTrustCircle(user, trustCircleId) {
    return {
      success: true,
      message: 'Trust circle details fetched',
      data: {
        user,
        trustCircleId
      }
    };
  },
  async updateTrustCircle(user, trustCircleId, payload) {
    const data = {};
    for (const field of ['name', 'monthlyAmount', 'maxMembers', 'NumberOfRounds', 'startDate']) {
      if (payload?.[field] !== undefined) data[field] = payload[field];
    }
    if (!Object.keys(data).length) throw new Error('Provide at least one circle field to update');
    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || !data.name.trim()) throw new Error('Circle name is required');
      data.name = data.name.trim();
    }
    if (data.startDate !== undefined) {
      if (typeof data.startDate !== 'string' || !Number.isFinite(Date.parse(data.startDate))) {
        throw new Error('Invalid circle start date');
      }
      data.startDate = new Date(data.startDate);
    }
    const circle = await prisma.trustCircle.update({
      where: { id: Number(trustCircleId), creatorId: Number(user.id), status: 'OPEN' },
      data,
    });
    await notifyCircleOwner(circle, 'CIRCLE_UPDATED', 'Circle updated', `"${circle.name}" has been updated.`);
    return {
      success: true,
      message: 'Trust circle updated',
      data: {
        user,
        trustCircleId,
        payload
      }
    };
  },
  async listMyTrustCircles(user) {
    try{
      console.log('Listing my trust circles for user', user);
      const circles = await prisma.trustCircle.findMany({
        where: {
          OR: [
            { creatorId: user.id },
            { members: { some: { userId: user.id } } },
          ],
        },
        include: {
          members: true,
          _count: { select: { messages: true } },
        }
      });
      console.log('My trust circles are:', circles);
      
      return {
        success: true,
        message: 'My trust circles listed',
        data: circles
      };
    }
    catch(err){
      console.error('Error listing my trust circles:', err);
      return {
        success: false,
        message: 'Failed to list my trust circles',
        error: err.message,
        data: {
          user
        }
      };
    }
  },
  async listPublicCreatedTrustCircles(userId) {
    const circles = await prisma.trustCircle.findMany({
      where: {
        creatorId: userId,
        deletedAt: null,
      },
      orderBy: { id: 'desc' },
      take: 5,
      select: {
        id: true,
        name: true,
        status: true,
        monthlyAmount: true,
        NumberOfRounds: true,
      },
    });

    return {
      success: true,
      message: 'Recent created trust circles listed',
      data: circles,
    };
  },
  async getCurrentCycle(user, trustCircleId) {
    return {
      success: true,
      message: 'Current cycle fetched',
      data: {
        user,
        trustCircleId
      }
    };
  },
  async createContribution(user, trustCircleId, payload) {
    return {
      success: true,
      message: 'Contribution created',
      data: {
        user,
        trustCircleId,
        payload
      }
    };
  },
  async listContributions(user, trustCircleId) {
    return {
      success: true,
      message: 'Contributions fetched',
      data: {
        user,
        trustCircleId,
        contributions: []
      }
    };
  },
  async rejectRequest(user, trustCircleId, payload) {
    const requestId = Number(payload.requestId);

    console.log(
      'Rejecting request with ID:', requestId,
      'for trust circle:', trustCircleId,
      'by user:', user
    );

    try {
      const { updatedRequest, circleName } = await prisma.$transaction(async (tx) => {
        await lockCircle(tx, trustCircleId);

        // Check if the circle exists
        const circle = await tx.trustCircle.findUnique({
          where: {
            id: Number(trustCircleId),
          },
        });

        if (!circle) {
          throw new Error('Trust circle not found');
        }

        // Check if the user is the creator
        if (circle.creatorId !== Number(user.id)) {
          throw new Error('You are not authorized to reject requests');
        }

        // // Check if the circle is open
        // if (circle.status !== 'OPEN') {
        //   throw new Error('Trust circle is not open');
        // }

        // Find the join request
        const request = await tx.requestJoinCircle.findUnique({
          where: {
            id: requestId,
          },
        });

        if (!request) {
          throw new Error('Join request not found');
        }

        if (request.circleId !== Number(trustCircleId)) {
          throw new Error('Request does not belong to this trust circle');
        }

        if (request.status !== 'PENDING') {
          throw new Error('Request is not pending');
        }

        // Reject request
        const updatedRequest = await tx.requestJoinCircle.update({
          where: {
            id: requestId,
          },
          data: {
            status: 'REJECTED',
            respondedAt: new Date(),
          },
        });

        return { updatedRequest, circleName: circle.name };
      });

      await notifyUser(updatedRequest.userId, {
        type: 'CIRCLE_JOIN_REJECTED',
        title: 'Join request rejected',
        body: `Your request to join "${circleName}" was rejected.`,
        link: '/circles/join',
      }).catch((error) => console.error('Could not notify user of rejected join request', {
        requestId,
        userId: updatedRequest.userId,
        error,
      }));

      return {
        success: true,
        message: 'Request rejected',
        data: updatedRequest,
      };

    } catch (err) {
      console.error('Failed to reject request:', err);

      return {
        success: false,
        message: 'Failed to reject request',
        error: err.message,
      };
    }
  },  
  
  async acceptRequest(user, trustCircleId, payload) {
  const requestId = Number(payload.requestId);

  console.log(
    'Accepting request with ID:', requestId,
    'for trust circle:', trustCircleId,
    'by user:', user
  );

  try {
    const result = await prisma.$transaction(async (tx) => {
      await lockCircle(tx, trustCircleId);

      // Check if the circle exists and belongs to the creator
      const circle = await tx.trustCircle.findUnique({
        where: {
          id: Number(trustCircleId),
        },
        include: {
          members: true,
        },
      });

      if (!circle) {
        throw new Error('Trust circle not found');
      }

      if (circle.creatorId !== Number(user.id)) {
        throw new Error('You are not authorized to accept requests');
      }

      if (circle.status !== 'OPEN') {
        throw new Error('Trust circle is not open');
      }

      if (circle.members.length >= circle.maxMembers) {
        throw new Error('Trust circle has reached its maximum capacity');
      }

      // Find the join request
      const request = await tx.requestJoinCircle.findUnique({
        where: {
          id: requestId,
        }
      });

      if (!request) {
        throw new Error('Join request not found');
      }

      if (request.circleId !== Number(trustCircleId)) {
        throw new Error('Request does not belong to this trust circle');
      }

      if (request.status !== 'PENDING') {
        throw new Error('Request is not pending');
      }

      // Check if user is already a member
      const existingMember = await tx.circleMember.findUnique({
        where: {
          circleId_userId: {
            circleId: Number(trustCircleId),
            userId: request.userId,
          },
        },
      });

      if (existingMember) {
        throw new Error('User is already a member of this trust circle');
      }

      // Accept request
      const updatedRequest = await tx.requestJoinCircle.update({
        where: {
          id: requestId,
        },
        data: {
          status: 'ACCEPTED',
          respondedAt: new Date(),
        },
      });

      // Add new member
      const newMember = await tx.circleMember.create({
        data: {
          circleId: Number(trustCircleId),
          userId: request.userId,
          username: request.username,
        },
      });

      return {
        updatedRequest,
        newMember,
      };
    });

    broadcastCircleChange(result.newMember.circleId);
    console.log('Accepted request:', result.updatedRequest);
    console.log('New member added:', result.newMember);

    void notifyUser(result.newMember.userId, {
      type: 'CIRCLE_JOIN',
      title: 'Join request accepted',
      body: 'Your request to join the circle was accepted.',
      link: `/circles/chats?circleId=${result.newMember.circleId}`,
    }).catch((error) => console.error('Could not notify new circle member', error));

    return {
      success: true,
      message: 'Request accepted',
      data: result,
    };

  } catch (err) {
    console.error('Failed to accept request:', err);

    return {
      success: false,
      message: 'Failed to accept request',
      error: err.message,
    };
  }
}
};

export default trustCircleService;

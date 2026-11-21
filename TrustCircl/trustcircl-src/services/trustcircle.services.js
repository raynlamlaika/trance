import { link } from "fs";
import { randomInt } from 'node:crypto';
import prisma from "../lib/prisma.js";
import { start } from "node:repl";

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 chars, no 0 O 1 I L
const CODE_LENGTH = 8;

export const generateJoinCode = () =>
  Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');


const trustCircleService = {
  async createTrustCircle(user, payload) {
    const { name, monthlyAmount, maxMembers } = payload;
    const startDate = new Date(payload.startDate);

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
              creatorId: user.id,
              joinCode,
              members: { create: { userId: user.id } },
            },
            include: { members: true },
          });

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
    return {
      success: true,
      message: 'Left trust circle',
      data: {
        user,
        trustCircleId
      }
    };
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

  async getTrustCircleMembers(user, trustCircleId) {
    return {
      success: true,
      message: 'Trust circle members fetched',
      data: {
        user,
        trustCircleId,
        members: []
      }
    };
  },

  async getTrustCircleMemberDetails(user, trustCircleId, memberId) {
    return {
      success: true,
      message: 'Trust circle member details fetched',
      data: {
        user,
        trustCircleId,
        memberId
      }
    };
  },

  async closeTrustCircle(user, trustCircleId) {
    return {
      success: true,
      message: 'Trust circle closed',
      data: {
        user,
        trustCircleId
      }
    };
  },
  async startTrustCircle(user, trustCircleId) {
    return {
      success: true,
      message: 'Trust circle started',
      data: {
        user,
        trustCircleId
      }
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
    return {
      success: true,
      message: 'My trust circles fetched',
      data: {
        user,
        circles: []
      }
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
  }


};

export default trustCircleService;

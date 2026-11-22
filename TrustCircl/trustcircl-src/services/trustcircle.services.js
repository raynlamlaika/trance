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

    if (!joinCode) {
      throw new Error('Join code is required');
    }

    const trustCircle = await prisma.trustCircle.findUnique({
      where: {
        joinCode: joinCode.trim().toUpperCase()
      },
      include: {
        members: true,
        requests: true
      }
    });

    if (!trustCircle) {
      throw new Error('Trust circle not found');
    }

    if (trustCircle.status !== 'OPEN') {
      throw new Error('Trust circle is not open');
    }

    if (trustCircle.startDate <= new Date()) {
      throw new Error('Trust circle has already started');
    }

    if (trustCircle.members.some(member => member.userId === user.id)) {
      throw new Error('User is already a member');
    }

    if (trustCircle.requests.some(request => request.userId === user.id)) {
      throw new Error('You already requested to join');
    }

    if (trustCircle.members.length >= trustCircle.maxMembers) {
      throw new Error('Trust circle is full');
    }

    const result = await prisma.requestJoinCircle.create({
      data: {
        circleId: trustCircle.id,
        userId: user.id
      }
    });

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
  },


  async rejectRequest(user, trustCircleId, payload) {
    try
    {
      const result = await prisma.trustCircleMember.delete({
        where: {
          trustCircleId_userId: {
            trustCircleId: trustCircleId,
            userId: payload.userId
          }
        }
      });
      return {
        success: true,
        message: 'Request rejected',
        data: {
          user,
          trustCircleId,
          payload
        }
      };
    }
    catch(err){
      return {
        success: false,
        message: 'Failed to reject request',
        error: err.message,
        data: {
          user,
          trustCircleId,
          payload
        }
      };
    }
  }

};

export default trustCircleService;

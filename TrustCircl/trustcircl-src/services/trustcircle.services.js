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
              creatorId: user.id,
              joinCode,
              NumberOfRounds: payload.NumberOfRounds || 3, // default to 3 rounds if not provided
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
    return {
      success: true,
      message: 'Trust circle closed',
      data: {
        user,
        trustCircleId
      }
    };
  },

  async startTrustCircle(user, trustCircleId,body) {

    // Implementation for starting a trust circle
    try
    {
      console.log("0900000000000this is the trust circle id", trustCircleId);
      console.log("this is the user", user);
      console.log("this is the body", body);


      

      // take the cice object
      const circle = await prisma.trustCircle.findUnique({
        where: {
          id: Number(trustCircleId),
        },
      });

      if (!circle) {
        throw new Error('Trust circle not found');
      }

      if (circle.status !== 'OPEN') {
        throw new Error('Trust circle is allready closed');
      }
      const membersOrderd = body.membersOrderd || [];
      const members = body.members || [];
      const data = new Map();
      for (let i = 0; i < membersOrderd.length; i++) {
        const memberId = membersOrderd[i];
        const member = members.find(m => m.id === memberId);
        if (!member) {
          throw new Error(`Member with ID ${memberId} not found in the provided members list`);
        }
        data.set(memberId, {
          userId: member.userId,
          order: i + 1,
          amount: Number(circle.monthlyAmount),
          cycle_time: 5, // days between turns — could come from circle config
        });
      }

      console.log("Members ordered:", data);
      const payload = {
        circle_id: circle.id,
        data,
        cycle_time: body.cycle_time, // days between turns — could come from circle config
        amount: Number(circle.monthlyAmount),
        idempotency_key: `circle:${circle.id}:start:${Date.now()}`,
      };
      // call mohammed service to start the circle
      // const result = await mohammedService.startCircle(payload);
      console.log("Circle started successfully:  ", payload);



      await prisma.trustCircle.update({
        where: { id: Number(trustCircleId) },
        data: { status: 'CLOSED' },
      });

      return {
        success: true,
        message: 'Trust circle started',
        data: {
          user,
          trustCircleId,
          body
        }
      };

    }
    catch(err){
      console.error('Error starting trust circle:', err);
      return {
        success: false,
        message: 'Failed to start trust circle',
        error: err.message,
        data: {
          user,
          trustCircleId
        }
      };
    }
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
    try{
      console.log('Listing my trust circles for user', user);
      const circles = await prisma.trustCircle.findMany({
        where: {
          members: {
            some: {
              userId: user.id
            }
          }
        },
        include: {
          members: true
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
      const result = await prisma.$transaction(async (tx) => {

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

        return updatedRequest;
      });

      console.log('Rejected request:', result);

      return {
        success: true,
        message: 'Request rejected',
        data: result,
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
        },
      });

      return {
        updatedRequest,
        newMember,
      };
    });

    console.log('Accepted request:', result.updatedRequest);
    console.log('New member added:', result.newMember);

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

import { link } from "fs";

const trustCircleService = {
  async createTrustCircle(user, payload) {
    return {
      success: true,
      message: 'Trust circle created successfully',
      code: 231-2323-343,
      data: {
        user,
        payload
      }
    };
  },

  async joinTrustCircle(user, trustCircleId) {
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
  }
};

export default trustCircleService;

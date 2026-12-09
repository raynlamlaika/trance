import { Router } from 'express';
import { authenticateChat, listMessages, createMessage } from '../services/circleChat.js';
import {
  createTrustCircle,
  joinTrustCircle,
  leaveTrustCircle,
  // inviteToTrustCircle,
  getTrustCircleMembers,
  getTrustCircleMemberDetails,
  removeTrustCircleMember,
  closeTrustCircle,
  startTrustCircle,
  getTrustCircle,
  updateTrustCircle,
  listMyTrustCircles,
  listPublicCreatedTrustCircles,
  getCurrentCycle,
  createContribution,
  listContributions,
  rejectRequest,
  joinRequest,
  listRequests,
  acceptRequest
} from '../controllers/trustcircle.controlers.js';
import {
  authenticateToken,
  isContributor,
  validateTrustCircle,
  isCircleCreator,
  isCircleMember,
  validateTrustCircleUpdate,
  validateJoin,
  joinLimiter,
  getCircleById
} from '../middleware/trustcircle.middleware.js';


const trustCircleRoutes = Router();
const auth = [authenticateToken, isContributor];
const member = [authenticateToken, isCircleMember];
const creator = [authenticateToken, getCircleById, isCircleCreator];

// --- Static routes first (must come before '/:id') ---
trustCircleRoutes.post('/create',                       ...auth, validateTrustCircle, createTrustCircle); // changed: removed isContributor
trustCircleRoutes.get('/circles',                       authenticateToken, listMyTrustCircles);
trustCircleRoutes.get('/users/:userId/created-circles', listPublicCreatedTrustCircles);
trustCircleRoutes.post('/join',                         ...auth, joinLimiter, validateJoin, joinTrustCircle); // changed: joinCode in body, rate limit, validation
trustCircleRoutes.post('/request',                      ...auth, joinRequest);                      // NEW
trustCircleRoutes.post('/:trustcircleId/reject',        ...auth, rejectRequest);                      // NEW
trustCircleRoutes.post('/:trustcircleId/accept',        ...auth, acceptRequest);                      // NEW

trustCircleRoutes.get('/:id/messages', authenticateChat, isCircleMember, listMessages);
trustCircleRoutes.post('/:id/messages', authenticateChat, isCircleMember, createMessage);

// --- Circle details and rules ---
trustCircleRoutes.get('/:id',            ...member,  getTrustCircle);                      // NEW
trustCircleRoutes.patch('/:id',          ...creator, validateTrustCircleUpdate, updateTrustCircle); // NEW (only while OPEN)
trustCircleRoutes.get('/requests/:id',   ...auth, listRequests); // NEW (only while OPEN)

// --- Lifecycle ---
trustCircleRoutes.delete('/:id', ...creator, closeTrustCircle);
trustCircleRoutes.post('/:id/start', ...creator, startTrustCircle);                 // changed: replaces PATCH /:id/confirm
trustCircleRoutes.post('/:id/close', ...creator, closeTrustCircle);                 // changed: creator only (was PATCH, any contributor)
trustCircleRoutes.post('/:id/leave', ...member,  leaveTrustCircle);                 // changed: member check (only while OPEN)

// --- Members ---
trustCircleRoutes.get('/:id/members',             ...auth, getTrustCircleMembers);        // changed: member check
trustCircleRoutes.get('/:id/members/:memberId',   ...member, getTrustCircleMemberDetails);  // changed: member check, memberId must belong to :id
trustCircleRoutes.delete('/:id/members/:userId',  authenticateToken, removeTrustCircleMember);

// --- Payments ---
trustCircleRoutes.get('/:id/cycles/current',  ...member, getCurrentCycle);          // NEW
trustCircleRoutes.post('/:id/contributions',  ...member, createContribution);       // NEW
trustCircleRoutes.get('/:id/contributions',   ...member, listContributions);        // NEW


export default trustCircleRoutes;

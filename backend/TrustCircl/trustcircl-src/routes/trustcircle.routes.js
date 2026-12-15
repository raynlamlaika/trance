import { Router } from 'express';
import { authenticateChat, listMessages, createMessage } from '../services/circleChat.js';
import {
  createTrustCircle,
  updateTrustCircle,
  updateMemberNote,
  leaveTrustCircle,
  removeTrustCircleMember,
  closeTrustCircle,
  startTrustCircle,
  listMyTrustCircles,
  listPublicCreatedTrustCircles,
  rejectRequest,
  joinRequest,
  listRequests,
  acceptRequest
} from '../controllers/trustcircle.controlers.js';
import {
  authenticateToken,
  isContributor,
  validateTrustCircle,
  validateCircleUpdate,
  isCircleCreator,
  isCircleMember,
  validateJoin,
  joinLimiter,
  validateStarting,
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
trustCircleRoutes.post('/request',                      ...auth, validateJoin, joinLimiter, joinRequest);
trustCircleRoutes.post('/:trustcircleId/reject',        ...auth, rejectRequest);                      // NEW
trustCircleRoutes.post('/:trustcircleId/accept',        ...auth, acceptRequest);                      // NEW

trustCircleRoutes.get('/:id/messages', authenticateChat, isCircleMember, listMessages);
trustCircleRoutes.post('/:id/messages', authenticateChat, isCircleMember, createMessage);

// --- Circle requests ---
trustCircleRoutes.get('/requests/:id',   ...auth, listRequests); // NEW (only while OPEN)

// --- Lifecycle ---
trustCircleRoutes.patch('/:id', ...creator, validateCircleUpdate, updateTrustCircle);
trustCircleRoutes.delete('/:id', ...creator, closeTrustCircle);
trustCircleRoutes.post('/:id/start', ...creator, validateStarting, startTrustCircle); // changed: replaces PATCH /:id/confirm
trustCircleRoutes.post('/:id/leave', ...member,  leaveTrustCircle);                 // changed: member check (only while OPEN)

// --- Members ---
trustCircleRoutes.patch('/:id/members/me/note', ...member, updateMemberNote);
trustCircleRoutes.delete('/:id/members/:userId',  authenticateToken, removeTrustCircleMember);


export default trustCircleRoutes;

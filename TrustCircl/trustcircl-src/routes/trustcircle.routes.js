import { Router } from 'express';
import {
  createTrustCircle,
  joinTrustCircle,
  leaveTrustCircle,
  inviteToTrustCircle,
  getTrustCircleMembers,
  getTrustCircleMemberDetails,
  closeTrustCircle
} from '../controllers/trustcircle.controlers.js';
import {
  authenticateToken,
  isContributor,
  validateTrustCircle
} from '../middleware/trustcircle.middleware.js';

const trustCircleRoutes = Router();

trustCircleRoutes.post('/create', authenticateToken, isContributor, validateTrustCircle, createTrustCircle);

trustCircleRoutes.post('/:id/join', authenticateToken, isContributor, joinTrustCircle);
trustCircleRoutes.post('/:id/leave', authenticateToken, isContributor, leaveTrustCircle);
trustCircleRoutes.post('/:id/invite', authenticateToken, isContributor, inviteToTrustCircle);
trustCircleRoutes.get('/:id/members', authenticateToken, isContributor, getTrustCircleMembers);
trustCircleRoutes.get('/:id/members/:memberId', authenticateToken, isContributor, getTrustCircleMemberDetails);

trustCircleRoutes.delete('/cercle/:id/me', authenticateToken, isContributor, closeTrustCircle);
trustCircleRoutes.patch('/:id/close', authenticateToken, isContributor, closeTrustCircle);

trustCircleRoutes.patch('/:id/confirm', authenticateToken, isContributor, closeTrustCircle);

export default trustCircleRoutes;
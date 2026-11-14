import { Router } from 'express';


const trustCircleRoutes = Router();


// trust creation
trustCircleRoutes.post('/create' , Midelware1, Midelware2, createTrustCircle);
// trust join
trustCircleRoutes.post('/:id/join', Midelware1, Midelware2, joinTrustCircle);
// trust leave
trustCircleRoutes.post('/:id/leave', Midelware1, Midelware2, leaveTrustCircle);
// trust invite
trustCircleRoutes.post('/:id/invite', Midelware1, Midelware2, inviteToTrustCircle);
// trust members
trustCircleRoutes.get('/:id/members', Midelware1, Midelware2, getTrustCircleMembers);
// trust member details
trustCircleRoutes.get('/:id/members/:memberId', Midelware1, Midelware2, getTrustCircleMemberDetails);
//PATCH CLOSE trust
trustCircleRoutes.patch('/:id/close', Midelware1, Midelware2, closeTrustCircle);

export default trustCircleRoutes;
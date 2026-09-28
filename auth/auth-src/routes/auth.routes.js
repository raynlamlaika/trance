import { Router } from 'express';
import { loginValidation, registerValidation, updateUserSchema ,validate } from '../middleware/validate.js';
import { register, login, logout, refresh, logoutAll , getMe, deleteMe, updateMe, verifyEmail} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
const authRoutes = Router();



//auth routes
authRoutes.post('/register', validate(registerValidation),register);
authRoutes.post('/login', validate(loginValidation), login);
authRoutes.post('/logout', authenticate, logout);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout-all', authenticate, logoutAll);



// user routes
authRoutes.get('/users/me', authenticate, getMe);
authRoutes.patch('/users/me', authenticate, validate(updateUserSchema), updateMe);
authRoutes.delete('/users/me', authenticate, deleteMe);


//email routes
router.post('/email/verify', verifyEmail);
router.post('/email/resend-verification', authenticate, resendVerification);


// //password routes
// router.post('/password/change', authenticate, changePassword);
// router.post('/password/forgot', forgotPassword);
// router.post('/password/reset', resetPassword);



// //oauth routes
// router.get(
//     '/google',
//     passport.authenticate('google', {
//         scope: ['openid', 'profile', 'email']
//     })
// );

// router.get(
//     '/google/callback',
//     passport.authenticate('google'),
//     googleCallback
// );

// //sessions routes
// router.get('/sessions', authenticate, getSessions);

// router.delete(
//     '/sessions/:sessionId',
//     authenticate,
//     deleteSession
// );

// router.delete(
//     '/sessions',
//     authenticate,
//     deleteAllSessions
// );

export default authRoutes;
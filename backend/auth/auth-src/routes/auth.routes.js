import { Router } from 'express';
import { validationDic, loginValidation, registerValidation, updateUserSchema ,validate, middelewareFP  } from '../middleware/validate.js';
import { authenticate} from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { register, login, logout, refresh, logoutAll , getMe, deleteMe, updateMe, verifyEmail, googleCallback, githubCallback, sendVerificationCode, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend, getFriendsListRequested, getFriendsList, getFriendStatus, changeUserRole, adminDeleteUser, adminSetUserFrozen} from '../controllers/auth.controller.js';
import { functionimplemetation } from '../services/auth.service.js';
import { forgotPassword } from '../controllers/auth.controller.js';
import { getFrozenUsers, getPublicProfile, getUserModerationInfo, searchUsers } from '../services/auth.service.public.js';
import passport, { githubOAuthEnabled } from '../lib/passport.js';
import { uploadAvatar } from '../middleware/avatarUpload.js';
import { removeAvatar, setAvatar } from '../controllers/avatar.controller.js';

const authRoutes = Router();



//auth routes
authRoutes.post('/register', validate(registerValidation),register);
authRoutes.post('/login', validate(loginValidation), login);
authRoutes.post('/logout', authenticate, logout);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout-all', authenticate, logoutAll);
authRoutes.post('/verify-email', verifyEmail);
authRoutes.post('/send-verification-code', sendVerificationCode); // Add this line to handle sending verification code


authRoutes.post('/api/getnames',validationDic ,functionimplemetation);
// Add this line to handle sending verification code
// get dic key is id addd to it the name of users

// virefiction dmail end point

// add req handling for role management requiremments that it will be need



// user routes
authRoutes.get('/users/me', authenticate, getMe);
authRoutes.patch('/users/me', authenticate, validate(updateUserSchema), updateMe);
authRoutes.delete('/users/me', authenticate, deleteMe);
authRoutes.delete('/users/:id', authenticate, requireAdmin, adminDeleteUser);
authRoutes.patch('/users/:id/freeze', authenticate, requireAdmin, adminSetUserFrozen);


authRoutes.get('/users/search', searchUsers);
authRoutes.get('/users/frozen', authenticate, requireAdmin, getFrozenUsers);
authRoutes.get('/users/:id/moderation', authenticate, requireAdmin, getUserModerationInfo);
authRoutes.get('/users/:username', getPublicProfile); // Add this line to handle fetching public profile by username

// forget password routes send link to email and reset password with token
// POST /auth/password/forgot
authRoutes.post('/password/forgot',middelewareFP, forgotPassword); // Implement middlewareFunction to handle the request
// POST /auth/password/reset
// requiest for handging rolem

// authRoutes.post('/save-logs', saveLoges); // Implement middlewareFunction to handle the request

authRoutes.post('/users/me/avatar', authenticate, uploadAvatar, setAvatar);
authRoutes.delete('/users/me/avatar', authenticate, removeAvatar);

//oauth routes
authRoutes.get(
    '/google',
    passport.authenticate('google', {
        scope: ['openid', 'profile', 'email'],
        session: false
    })
);

authRoutes.get(
    '/google/callback',
    passport.authenticate('google', {
        session: false,
        failureRedirect: new URL(
            '/login',
            process.env.FRONTEND_URL || 'http://localhost:5173'
        ).toString()
    }),
    googleCallback
);

const githubOAuthUnavailable = (req, res, next) => {
    if (!githubOAuthEnabled) {
        return res.status(503).json({ message: 'GitHub OAuth is not configured' });
    }
    return next();
};

authRoutes.get(
    '/github',
    githubOAuthUnavailable,
    passport.authenticate('github', { scope: ['user:email'], session: false })
);

authRoutes.get(
    '/github/callback',
    githubOAuthUnavailable,
    (req, res, next) => {
        passport.authenticate('github', { session: false }, (error, user, info) => {
            if (error || !user) {
                console.error('[GitHub OAuth] Callback failed:', error?.message || info?.message || 'No user returned');
                return res.redirect(new URL(
                    '/login?oauth=github_failed',
                    process.env.FRONTEND_URL || 'http://localhost:5173'
                ).toString());
            }

            req.user = user;
            return next();
        })(req, res, next);
    },
    githubCallback
);


authRoutes.post('/internal/auth/role', changeUserRole); // Add this line to handle Google OAuth callback

// // friend system routes
authRoutes.get('/friends/listrequested', authenticate, getFriendsListRequested);
authRoutes.get('/friends/status/:friendId', authenticate, getFriendStatus);
authRoutes.post('/friends/request', authenticate, sendFriendRequest);
authRoutes.post('/friends/accept', authenticate, acceptFriendRequest);
authRoutes.post('/friends/reject', authenticate, rejectFriendRequest);
authRoutes.get('/friends/list', authenticate, getFriendsList);
authRoutes.delete('/friends/:friendId', authenticate, removeFriend);

// get



// 2FA routes to add
// POST	/auth/2fa/setup	Generate secret and QR code
// POST	/auth/2fa/verify-setup	Verify OTP and activate 2FA
// POST	/auth/2fa/verify	Verify OTP during login
// POST	/auth/2fa/disable	Disable 2FA
// POST	/auth/2fa/backup-codes	Regenerate backup codes
// POST	/auth/2fa/backup-verify	Authenticate using a backup code

//email routes
// authRoutes.post('/email/verify', verifyEmail);
// authRoutes.post('/email/resend-verification', authenticate, resendVerification);


// //password routes
// router.post('/password/change', authenticate, changePassword);
// router.post('/password/forgot', forgotPassword);
// router.post('/password/reset', resetPassword);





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
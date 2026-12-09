import { Router } from 'express';
import { validationDic, loginValidation, registerValidation, updateUserSchema ,validate, middelewareFP  } from '../middleware/validate.js';
import { authenticate} from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { register, login, logout, refresh, logoutAll , getMe, deleteMe, updateMe, verifyEmail, googleCallback, githubCallback, sendVerificationCode, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend, getFriendsListRequested, getFriendsList, getFriendStatus, changeUserRole, adminDeleteUser, adminSetUserFrozen, chnagePassword} from '../controllers/auth.controller.js';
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


authRoutes.post('/password/forgot',middelewareFP, forgotPassword); // Implement middlewareFunction to handle the request

authRoutes.post('/users/me/avatar', authenticate, uploadAvatar, setAvatar);
authRoutes.delete('/users/me/avatar', authenticate, removeAvatar);
authRoutes.post('/users/me/change-password', authenticate, chnagePassword); // Add this line to handle changing user password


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
            process.env.FRONTEND_URL || 'http://localhost:8080'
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
                    process.env.FRONTEND_URL || 'http://localhost:8080'
                ).toString());
            }

            req.user = user;
            return next();
        })(req, res, next);
    },
    githubCallback
);


authRoutes.post('/internal/auth/role', changeUserRole); // Add this line to handle Google OAuth callback



authRoutes.get('/friends/listrequested', authenticate, getFriendsListRequested);
authRoutes.get('/friends/status/:friendId', authenticate, getFriendStatus);
authRoutes.post('/friends/request', authenticate, sendFriendRequest);
authRoutes.post('/friends/accept', authenticate, acceptFriendRequest);
authRoutes.post('/friends/reject', authenticate, rejectFriendRequest);
authRoutes.get('/friends/list', authenticate, getFriendsList);
authRoutes.delete('/friends/:friendId', authenticate, removeFriend);


export default authRoutes;
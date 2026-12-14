import { Router } from 'express';
import { validationDic, loginValidation, registerValidation, updateUserSchema, roleChangeSchema, validate } from '../middleware/validate.js';
import { authenticate} from '../middleware/authenticate.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { register, login, logout, refresh, logoutAll , getMe, deleteMe, updateMe, verifyEmail, githubCallback, sendVerificationCode, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend, getFriendsListRequested, getFriendsList, getFriendStatus, changeUserRole, adminDeleteUser, adminSetUserFrozen, adminUpdateUser, adminSetUserRole, chnagePassword, addcontributorrequest} from '../controllers/auth.controller.js';
import { functionimplemetation } from '../services/auth.service.js';
import { getFrozenUsers, getPublicProfile, getUserModerationInfo, searchUsers } from '../services/auth.service.public.js';
import passport, { githubOAuthEnabled } from '../lib/passport.js';
import { uploadAvatar } from '../middleware/avatarUpload.js';
import { removeAvatar, setAvatar } from '../controllers/avatar.controller.js';
import { getFriendMessages, postFriendMessage } from '../controllers/friend-chat.controller.js';
import { rateLimit } from 'express-rate-limit';
const authRoutes = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,                 // 10 login requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again later.' },
});



//auth routes
authRoutes.post('/register', validate(registerValidation),register);
authRoutes.post('/login', loginLimiter, validate(loginValidation), login);
authRoutes.post('/logout', logout);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout-all', authenticate, logoutAll);
authRoutes.post('/verify-email', verifyEmail);
authRoutes.post('/send-verification-code', sendVerificationCode); // Add this line to handle sending verification code


authRoutes.post('/api/getnames',validationDic ,functionimplemetation);



// user routes
authRoutes.get('/users/me', authenticate, getMe);
authRoutes.patch('/users/me', authenticate, validate(updateUserSchema), updateMe);
authRoutes.delete('/users/me', authenticate, deleteMe);

// admin-user routes
authRoutes.delete('/users/:id', authenticate, requireAdmin, adminDeleteUser);
authRoutes.patch('/users/:id/freeze', authenticate, requireAdmin, adminSetUserFrozen);
authRoutes.patch('/users/:id', authenticate, requireAdmin, validate(updateUserSchema), adminUpdateUser);
authRoutes.patch('/users/:id/role', authenticate, requireAdmin, validate(roleChangeSchema), adminSetUserRole);


authRoutes.post('/users/:id/requesttobecontributor', authenticate, addcontributorrequest);


authRoutes.get('/users/search', searchUsers);
authRoutes.get('/users/frozen', authenticate, requireAdmin, getFrozenUsers);
authRoutes.get('/users/:id/moderation', authenticate, requireAdmin, getUserModerationInfo);
authRoutes.get('/users/:username', getPublicProfile); // Add this line to handle fetching public profile by username


authRoutes.post('/users/me/avatar', authenticate, uploadAvatar, setAvatar);
authRoutes.delete('/users/me/avatar', authenticate, removeAvatar);
authRoutes.post('/users/me/change-password', authenticate, chnagePassword); // Add this line to handle changing user password


// OAuth routes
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


authRoutes.post('/internal/auth/role', changeUserRole);



authRoutes.get('/friends/listrequested', authenticate, getFriendsListRequested);
authRoutes.get('/friends/status/:friendId', authenticate, getFriendStatus);
authRoutes.post('/friends/request', authenticate, sendFriendRequest);
authRoutes.post('/friends/accept', authenticate, acceptFriendRequest);
authRoutes.post('/friends/reject', authenticate, rejectFriendRequest);
authRoutes.get('/friends/list', authenticate, getFriendsList);
authRoutes.get('/friends/:friendId/messages', authenticate, getFriendMessages);
authRoutes.post('/friends/:friendId/messages', authenticate, postFriendMessage);
authRoutes.delete('/friends/:friendId', authenticate, removeFriend);


export default authRoutes;


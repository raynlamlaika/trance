const dotenv = require('dotenv');

const express = require('express');

const router = express.Router();


/*

AUTH
├── POST   /auth/register
├── POST   /auth/login
├── POST   /auth/logout
├── POST   /auth/refresh
└── POST   /auth/logout-all

USER
├── GET    /users/me
├── PATCH  /users/me
└── DELETE /users/me

PASSWORD
├── POST   /auth/password/change
├── POST   /auth/password/forgot
└── POST   /auth/password/reset

EMAIL
├── POST   /auth/email/verify
└── POST   /auth/email/resend-verification

OAUTH
├── GET    /auth/google
├── GET    /auth/google/callback
├── GET    /auth/42
└── GET    /auth/42/callback

SESSIONS
├── GET    /auth/sessions
├── DELETE /auth/sessions/:sessionId
└── DELETE /auth/sessions

*/

//auth routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', authenticate, logout);
router.post('/refresh', refresh);
router.post('/logout-all', authenticate, logoutAll);

//user routes
router.get('/users/me', authenticate, getMe);
router.patch('/users/me', authenticate, validate(updateUserSchema), updateMe);
router.delete('/users/me', authenticate, deleteMe);


//password routes
router.post('/password/change', authenticate, changePassword);
router.post('/password/forgot', forgotPassword);
router.post('/password/reset', resetPassword);

//email routes
router.post('/email/verify', verifyEmail);
router.post('/email/resend-verification', authenticate, resendVerification);


//oauth routes
router.get(
    '/google',
    passport.authenticate('google', {
        scope: ['openid', 'profile', 'email']
    })
);

router.get(
    '/google/callback',
    passport.authenticate('google'),
    googleCallback
);

//sessions routes
router.get('/sessions', authenticate, getSessions);

router.delete(
    '/sessions/:sessionId',
    authenticate,
    deleteSession
);

router.delete(
    '/sessions',
    authenticate,
    deleteAllSessions
);
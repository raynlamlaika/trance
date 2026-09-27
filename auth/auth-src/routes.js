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
router.post('/register', (req, res) => {});
router.post('/login', (req, res) => {});
router.post('/logout', (req, res) => {});
router.post('/refresh', (req, res) => {});
router.post('/logout-all', (req, res) => {});

//user routes
router.get('/users/me', (req, res) => {});
router.patch('/users/me', (req, res) => {});
router.delete('/users/me', (req, res) => {});

//password routes
router.post('/password/change', (req, res) => {});
router.post('/password/forgot', (req, res) => {});
router.post('/password/reset', (req, res) => {});

//email routes
router.post('/email/verify', (req, res) => {});
router.post('/email/resend-verification', (req, res) => {});

//oauth routes
router.get('/google', (req, res) => {});
router.get('/google/callback', (req, res) => {});
router.get('/42', (req, res) => {});
router.get('/42/callback', (req, res) => {});

//sessions routes
router.get('/sessions', (req, res) => {});
router.delete('/sessions/:sessionId', (req, res) => {});
router.delete('/sessions', (req, res) => {});

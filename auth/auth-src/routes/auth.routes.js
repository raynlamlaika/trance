import { Router } from 'express';
import { loginValidation, registerValidation, validate } from '../middleware/validate.js';
import { register, login, logout, refresh, logoutAll } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
const authRoutes = Router();



//auth routes
authRoutes.post('/register', validate(registerValidation),register);
authRoutes.post('/login', validate(loginValidation), login);
authRoutes.post('/logout', authenticate, logout);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout-all', authenticate, logoutAll);



export default authRoutes;
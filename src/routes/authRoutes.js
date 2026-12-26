const express = require('express');
const authRouter = express.Router();
const userController = require('../controllers/authController');

// POST /auth/register
authRouter.post('/register', userController.registerUser);

// POST /auth/login
authRouter.post('/login', userController.loginUser)

// POST /auth/logout
authRouter.post('/logout', userController.logoutUser)

module.exports = authRouter;

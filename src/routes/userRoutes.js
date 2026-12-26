const express = require('express');
const userRouter = express.Router();
const userController = require('../controllers/userController');

// GET /auth/users (optional: fetch all users)
userRouter.get('/', userController.fetchUsers);
userRouter.get('/search', userController.searchUsers);
userRouter.get('/:id', userController.getUser);

module.exports = userRouter;

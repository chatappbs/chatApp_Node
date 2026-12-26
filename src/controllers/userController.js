const userModel = require('../models/userModel');

// GET /auth/users - Fetch all users
const fetchUsers = async (req, res, next) => {
  try {
    const users = await userModel.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// GET /user - Fetch user By Id
const getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await userModel.getUserById(id);

    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }

    // Remove password before sending response
    delete user.password;

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// GET /users/search?q=john
const searchUsers = async (req, res, next) => {
  try {
    const q = req.query.q?.trim();

    // 1. Validate query parameter
    if (!q) {
      const error = new Error('Search query (q) is required.');
      error.statusCode = 400;
      throw error;
    }

    // 2. Optional: exclude the logged-in user if req.user is set by auth middleware
    const currentUserId = req.user?.id || null;

    // 3. Query database
    const users = await userModel.searchUsers(q, currentUserId);

    // 4. Return matching users
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  fetchUsers,
  getUser,
  searchUsers
};

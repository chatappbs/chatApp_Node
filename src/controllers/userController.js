const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

// POST /api/users - Register a new user
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate input
    if (!name || !email || !password) {
      const error = new Error('Name, email, and password are required.');
      error.statusCode = 400;
      throw error;
    }

    // 2. Check if email already exists
    const existingUser = await userModel.getUserByEmail(email);
    if (existingUser) {
      const error = new Error('Email is already registered.');
      error.statusCode = 409;
      throw error;
    }

    // 3. Hash the password before saving
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Save user in PostgreSQL
    const newUser = await userModel.createUser(name, email, hashedPassword);

    res.status(201).json({
      success: true,
      message: 'User created successfully'
    });
  } catch (error) {
    next(error); // Passes error to errorHandler middleware
  }
};

// POST /api/users/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      const error = new Error('Email and password are required.');
      error.statusCode = 400;
      throw error;
    }

    // 2. Check if email exists in database
    const user = await userModel.getUserByEmail(email);
    if (!user) {
      const error = new Error('User not found with this email.');
      error.statusCode = 404;
      throw error;
    }

    // 3. Compare plain password with stored hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const error = new Error('Incorrect password.');
      error.statusCode = 401;
      throw error;
    }

    // 4. Generate JWT Access Token
    const accessToken = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    // 5. Return user info (without password) and access token
    res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken
    });
  } catch (error) {
    next(error);
  }
};


// GET /api/users - Fetch all users
const fetchUsers = async (req, res, next) => {
  try {
    const users = await userModel.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  fetchUsers,
};

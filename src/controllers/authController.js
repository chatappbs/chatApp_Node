const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authModel = require('../models/authModel');
const userModel = require('../models/userModel');

// POST /auth/users - Register a new user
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

// POST /auth/login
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

// POST /auth/users/logout
// POST /auth/users/logout
const logoutUser = async (req, res, next) => {
  try {
    // 1. Get token directly from Authorization header OR request body (no "Bearer " required)
    const rawAuthHeader = req.headers.authorization;
    const token = rawAuthHeader
      ? rawAuthHeader.replace(/^Bearer\s+/i, '').trim()
      : req.body?.accessToken;

    if (!token) {
      const error = new Error('Access token is required.');
      error.statusCode = 401;
      throw error;
    }

    // 2. Verify the JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const error = new Error('Invalid or expired token.');
      error.statusCode = 401;
      throw error;
    }

    // 3. Update user's last_seen_at in PostgreSQL
    await userModel.updateLastSeen(decoded.id);

    // 4. Return success
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser
};
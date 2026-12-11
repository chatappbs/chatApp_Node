const db = require('../config/db');

// Create a new user
const createUser = async (name, email, hashedPassword) => {
  const query = `
    INSERT INTO users (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at;
  `;
  const values = [name, email, hashedPassword];
  const result = await db.query(query, values);
  return result.rows[0];
};

// Get all users (excluding passwords)
const getAllUsers = async () => {
  const query = `
    SELECT id, name, email, created_at 
    FROM users 
    ORDER BY id ASC;
  `;
  const result = await db.query(query);
  return result.rows;
};

// Find a single user by email (used to check duplicates or login)
const getUserByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1;';
  const result = await db.query(query, [email]);
  return result.rows[0];
};

module.exports = {
  createUser,
  getAllUsers,
  getUserByEmail,
};

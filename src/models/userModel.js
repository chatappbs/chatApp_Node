const db = require("../config/db");

// Create a new user
const createUser = async (name, email, hashedPassword) => {
  const query = `
    INSERT INTO users (name, email, password, avatar_url, last_seen_at)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, email, avatar_url, last_seen_at, created_at;
  `;
  const values = [name, email, hashedPassword];
  const result = await db.query(query, values);
  return result.rows[0];
};

// Get all users (excluding passwords)
const getAllUsers = async () => {
  const query = `
    SELECT id, name, email, created_at, avatar_url, last_seen_at
    FROM users 
    ORDER BY id ASC;
  `;
  const result = await db.query(query);
  return result.rows;
};

// Find a single user by email (used to check duplicates or login)
const getUserByEmail = async (email) => {
  const query = "SELECT * FROM users WHERE email = $1;";
  const result = await db.query(query, [email]);
  return result.rows[0];
};

// Find a single user by id 
const getUserById = async (id) => {
  const query = "SELECT * FROM users WHERE id = $1;";
  const result = await db.query(query, [id]);
  return result.rows[0];
};

// search users
const searchUsers = async (searchTerm, currentUserId = null, limit = 20) => {
  const query = `
    SELECT id, name, email, avatar_url, last_seen_at
    FROM users
    WHERE (name ILIKE $1 OR email ILIKE $1)
      AND ($2::int IS NULL OR id != $2)
    ORDER BY name ASC
    LIMIT $3;
  `;
  const values = [`%${searchTerm}%`, currentUserId, limit];
  const result = await db.query(query, values);
  return result.rows;
};


// Revoke refresh token
const revokeRefreshToken = async (tokenHash) => {
  const result = await pool.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL
     RETURNING id`,
    [tokenHash],
  );
  return result.rows[0];
};

// Update user's last_seen_at timestamp
const updateLastSeen = async (userId) => {
  await db.query(
    `UPDATE users SET last_seen_at = NOW() WHERE id = $1`,
    [userId]
  );
};


module.exports = {
  createUser,
  getAllUsers,
  searchUsers,
  getUserByEmail,
  getUserById,
  revokeRefreshToken,
  updateLastSeen,
};

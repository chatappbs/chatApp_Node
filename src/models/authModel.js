const db = require("../config/db");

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
  await pool.query(
    `UPDATE users
     SET last_seen_at = NOW()
     WHERE id = $1`,
    [userId],
  );
};

module.exports = {
  revokeRefreshToken,
  updateLastSeen
};
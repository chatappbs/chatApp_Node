const db = require('../config/db');

const revokeRefreshToken = async (tokenHash) => {
  const result = await db.query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL
     RETURNING id`,
    [tokenHash],
  );
  return result.rows[0];
};

const updateLastSeen = async (userId) => {
  await db.query(
    `UPDATE users
     SET last_seen_at = NOW()
     WHERE id = $1`,
    [userId],
  );
};

module.exports = {
  revokeRefreshToken,
  updateLastSeen,
};
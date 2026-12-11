const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message || err);

  // PostgreSQL unique constraint violation (e.g., duplicate email)
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A user with this email already exists.',
    });
  }

  // Custom or general server errors
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;

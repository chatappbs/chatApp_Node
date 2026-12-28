const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middlewares/errorHandler');
const db = require('./config/db');

const app = express();

// Middleware to parse incoming JSON requests
app.use(cors({ origin: '*' }));
app.use(express.json());

// Basic health check that also verifies the database connection.
app.get('/', async (req, res) => {
  const result = await db.query('SELECT NOW()');
  res.status(200).json({
    message: 'API is running',
    db_time: result.rows[0].now,
  });
});

app.use('/users', userRoutes);
app.use('/auth', authRoutes);

app.use(errorHandler);

module.exports = app;

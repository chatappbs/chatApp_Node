const express = require('express');
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require('./middlewares/errorHandler');
const db = require('./config/db');

const app = express();

// Middleware to parse incoming JSON requests
app.use(express.json());

// Basic test route to check server and DB status
app.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT NOW()');
    res.status(200).json({
      message: 'API is running',
      db_time: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Register your user routes here later:
app.use('/users', userRoutes);
app.use('/auth', authRoutes);

// Error Handler
app.use(errorHandler);

module.exports = app;

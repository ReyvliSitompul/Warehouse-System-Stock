import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './src/config/database.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📡 Test API: http://localhost:${PORT}/api/test`);
  console.log(`🗄️ Test DB: http://localhost:${PORT}/api/test-db`);
});

app.use(cors());
app.use(express.json());

// =========================
// TEST ROUTES
// =========================

app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend is running!'
  });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.json({
      success: true,
      time: result.rows[0].now
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// =========================
// AUTH ROUTES
// =========================

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Demo account
    if (
      email === 'admin@system.com' &&
      password === 'Admin123!'
    ) {
      return res.json({
        success: true,
        message: 'Login successful',
        user: {
          id: 1,
          name: 'System Administrator',
          email: 'admin@system.com',
          role: 'admin'
        },
        token: 'demo-jwt-token'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// LOGOUT
app.post('/api/auth/logout', async (req, res) => {
  try {
    return res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// PROFILE
app.get('/api/auth/profile', async (req, res) => {
  try {
    return res.json({
      success: true,
      user: {
        id: 1,
        name: 'System Administrator',
        email: 'admin@system.com',
        role: 'admin'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// CHANGE PASSWORD
app.post('/api/auth/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    return res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// // =========================
// // START SERVER
// // =========================

// app.listen(PORT, () => {
//   console.log(`✅ Server running on http://localhost:${PORT}`);
//   console.log(`📡 Test API: http://localhost:${PORT}/api/test`);
//   console.log(`🗄️ Test DB: http://localhost:${PORT}/api/test-db`);
// });
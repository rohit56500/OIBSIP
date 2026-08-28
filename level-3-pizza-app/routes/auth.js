const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { readDb, writeDb } = require('../db');
const { getTransporter } = require('../cron');

const JWT_SECRET = process.env.JWT_SECRET || 'pizzanow_super_secret_jwt_key_2026';

// Middleware for authenticating JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Access denied: No token provided' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: 'Invalid or expired session token' });
    req.user = user;
    next();
  });
}

// Middleware for Admin only
function requireAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Admin access only' });
    }
    next();
  });
}

// ─── 1. USER REGISTRATION (with Email Verification) ───────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (password.length < 8 || !/\d/.test(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and contain at least 1 number.' });
    }

    const db = readDb();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    const verificationToken = crypto.randomBytes(24).toString('hex');
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      id: 'usr_' + Date.now(),
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'user',
      isVerified: false,
      verificationToken,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);

    // Send verification email
    try {
      const transporter = await getTransporter();
      const verifyUrl = `http://localhost:5000/verify.html?token=${verificationToken}`;
      const mailOptions = {
        from: '"PizzaNow Verification" <auth@pizzanow.com>',
        to: email,
        subject: '🍕 Verify Your PizzaNow Account',
        html: `
          <div style="font-family: sans-serif; max-width: 500px; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2>Welcome to PizzaNow, ${name}! 🍕</h2>
            <p>Thank you for registering. Please click the button below to verify your email address and activate your account:</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${verifyUrl}" style="background: #e94560; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Verify Email Address</a>
            </p>
            <p style="font-size: 12px; color: #777;">Or copy and paste this link in your browser: ${verifyUrl}</p>
          </div>
        `
      };
      await transporter.sendMail(mailOptions);
    } catch (mailErr) {
      console.warn('Could not dispatch verification email:', mailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful! A verification link has been sent to your email.',
      verificationToken // returned for easy instant verification in test environment
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// ─── 2. VERIFY EMAIL ──────────────────────────────────────────────────────────
router.get('/verify-email/:token', (req, res) => {
  const { token } = req.params;
  const db = readDb();
  const user = db.users.find(u => u.verificationToken === token);

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
  }

  user.isVerified = true;
  user.verificationToken = null;
  writeDb(db);

  return res.json({ success: true, message: 'Email successfully verified! You can now log in.' });
});

// ─── 3. USER LOGIN ────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials. Please try again.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Invalid credentials. Please try again.' });
    }

    if (!user.isVerified && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
        needsVerification: true,
        verificationToken: user.verificationToken
      });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// ─── 4. ADMIN LOGIN (Separate Admin Route) ───────────────────────────────────
router.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === 'admin');

    if (!user) {
      return res.status(403).json({ success: false, message: 'Unauthorized: Not an administrator account.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Invalid administrative credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      success: true,
      message: 'Admin authorization granted.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: 'admin' }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during admin login.' });
  }
});

// ─── 5. FORGOT PASSWORD ───────────────────────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ success: true, message: 'If this email exists in our records, a password reset link has been dispatched.' });
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    const expires = Date.now() + 3600000; // 1 hour

    db.resetTokens = db.resetTokens || [];
    db.resetTokens.push({
      email: user.email,
      token: resetToken,
      expires
    });
    writeDb(db);

    const resetUrl = `http://localhost:5000/reset-password.html?token=${resetToken}`;
    try {
      const transporter = await getTransporter();
      await transporter.sendMail({
        from: '"PizzaNow Security" <security@pizzanow.com>',
        to: user.email,
        subject: '🔒 Reset Your PizzaNow Password',
        html: `
          <div style="font-family: sans-serif; max-width: 500px; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
            <h2>Password Reset Request</h2>
            <p>Hi ${user.name}, we received a request to reset your password. Click the link below to set a new password:</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
            </p>
            <p style="font-size: 12px; color: #777;">This link will expire in 1 hour. If you did not make this request, you can safely ignore this email.</p>
          </div>
        `
      });
    } catch (mErr) {
      console.warn('Mail delivery simulation:', mErr.message);
    }

    return res.json({
      success: true,
      message: 'Password reset link sent to your email address.',
      resetToken // returned for testing ease
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error during password reset request.' });
  }
});

// ─── 6. RESET PASSWORD ────────────────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    if (newPassword.length < 8 || !/\d/.test(newPassword)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters with 1+ number.' });
    }

    const db = readDb();
    db.resetTokens = db.resetTokens || [];
    const recordIndex = db.resetTokens.findIndex(r => r.token === token && r.expires > Date.now());

    if (recordIndex === -1) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const record = db.resetTokens[recordIndex];
    const user = db.users.find(u => u.email === record.email);
    if (!user) {
      return res.status(400).json({ success: false, message: 'User not found.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    db.resetTokens.splice(recordIndex, 1);
    writeDb(db);

    return res.json({ success: true, message: 'Password reset successful! You may now log in with your new credentials.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error resetting password.' });
  }
});

module.exports = {
  router,
  authenticateToken,
  requireAdmin
};

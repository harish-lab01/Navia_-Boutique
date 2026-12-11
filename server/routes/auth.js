const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const { knex } = require('../database/db');
const { authenticate } = require('../middleware/auth');

// Nodemailer transporter — Gmail + App Password
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

const router = express.Router();

// Validation helpers
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPassword = (password) => password && password.length >= 8;

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    // Validate required fields
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }
    if (!isValidEmail(email.trim())) {
      return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    // Check email uniqueness
    const existing = await knex('users').where({ email: email.trim().toLowerCase() }).first();
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();

    await knex('users').insert({
      id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      mobile: mobile ? mobile.trim() : null,
      role: 'customer',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    const token = jwt.sign(
      { id, name: name.trim(), email: email.trim().toLowerCase(), role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: { id, name: name.trim(), email: email.trim().toLowerCase(), role: 'customer' }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }

    const user = await knex('users').where({ email: email.trim().toLowerCase() }).first();
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await knex('users')
      .where({ id: req.user.id })
      .select('id', 'name', 'email', 'mobile', 'address', 'city', 'pincode', 'role', 'created_at')
      .first();

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, mobile, address, city, pincode } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }

    await knex('users').where({ id: req.user.id }).update({
      name: name.trim(),
      mobile: mobile ? mobile.trim() : null,
      address: address ? address.trim() : null,
      city: city ? city.trim() : null,
      pincode: pincode ? pincode.trim() : null,
      updated_at: new Date().toISOString()
    });

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Valid email is required.' });
    }

    const user = await knex('users').where({ email: email.trim().toLowerCase() }).first();

    // Always return success — don't reveal whether the email exists
    if (!user) {
      return res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
    }

    // Generate reset token; only its SHA-256 hash is stored in the DB
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiry = Date.now() + 3600000; // 1 hour

    await knex('users').where({ id: user.id }).update({
      reset_token: tokenHash,
      reset_token_expiry: expiry,
      updated_at: new Date().toISOString()
    });

    // Build reset link
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetLink = `${clientUrl}/reset-password?token=${resetToken}`;

    // Send email via Nodemailer
    await transporter.sendMail({
      from: `"NAVIA Boutique" <${process.env.GMAIL_USER}>`,
      to: user.email,
      subject: 'Reset your NAVIA password',
      html: `
        <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #FAFAF9; border: 1px solid #E8E2DA;">
          <h2 style="font-size: 22px; color: #1A1A1A; margin-bottom: 8px;">Password Reset</h2>
          <p style="color: #5A5A5A; font-size: 15px; margin-bottom: 24px;">
            Hi ${user.name}, we received a request to reset your NAVIA Boutique password.
            Click the button below to set a new password. This link expires in <strong>1 hour</strong>.
          </p>
          <a href="${resetLink}"
             style="display: inline-block; background: #C9A96E; color: #fff; padding: 12px 28px;
                    text-decoration: none; font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">
            Reset Password
          </a>
          <p style="color: #9A9A9A; font-size: 12px; margin-top: 24px;">
            If you didn't request this, you can ignore this email. Your password won't change.
          </p>
          <hr style="border: none; border-top: 1px solid #E8E2DA; margin: 24px 0;" />
          <p style="color: #C9C3BB; font-size: 11px;">NAVIA Boutique &mdash; Curated fashion for the discerning wardrobe.</p>
        </div>
      `,
    });

    res.json({
      success: true,
      message: 'Password reset link sent to your email.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Reset token is required.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    // Token lookup: hash the incoming token before comparing
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await knex('users')
      .where({ reset_token: tokenHash })
      .where('reset_token_expiry', '>', Date.now())
      .first();

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await knex('users').where({ id: user.id }).update({
      password: hashedPassword,
      reset_token: null,
      reset_token_expiry: null,
      updated_at: new Date().toISOString()
    });

    res.json({ success: true, message: 'Password reset successfully. Please login.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/auth/change-password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
    }
    if (!isValidPassword(newPassword)) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
    }

    const user = await knex('users').where({ id: req.user.id }).first();
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await knex('users').where({ id: req.user.id }).update({
      password: hashedPassword,
      updated_at: new Date().toISOString()
    });

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

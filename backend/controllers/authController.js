const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');
const generateTokens = require('../utils/generateToken');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'dummy_client_id');

/**
 * Register a new Patient
 * Validates input, ensures uniqueness, creates user, and logs audit event.
 */
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { username, password } = req.body;

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ success: false, error: 'Username already exists' });
    }

    // Role defaults to Patient in schema; explicitly forbid setting higher roles via registration
    const newUser = new User({
      username,
      password,
      role: 'Patient',
    });

    await newUser.save();

    await AuditLog.create({
      userId: newUser._id,
      action: 'LOGIN_SUCCESS', // Or PROFILE_CREATED
      ipAddress: req.ip || req.connection.remoteAddress,
      details: 'Patient registered successfully',
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: { id: newUser._id, username: newUser.username, role: newUser.role },
    });
  } catch (error) {
    console.error('[Auth Controller - Register Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error during registration' });
  }
};

/**
 * Login User
 * Validates credentials, issues JWT via HTTP-only cookies, and logs audit event.
 */
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      // Log failed attempt
      await AuditLog.create({
        action: 'LOGIN_FAILED',
        ipAddress: req.ip || req.connection.remoteAddress,
        details: `Failed login attempt for non-existent username: ${username}`,
      });
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN_FAILED',
        ipAddress: req.ip || req.connection.remoteAddress,
        details: 'Invalid password',
      });
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Generate and set tokens in cookies
    generateTokens(res, user._id, user.role);

    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN_SUCCESS',
      ipAddress: req.ip || req.connection.remoteAddress,
      details: 'User logged in successfully',
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: { id: user._id, username: user.username, role: user.role, mfaEnabled: !!user.mfaSecret },
    });
  } catch (error) {
    console.error('[Auth Controller - Login Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error during login' });
  }
};

/**
 * Google OAuth Login/Register
 * Verifies Google ID token, registers or logs in user, issues JWT, logs audit event.
 */
exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, error: 'Google ID token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name } = payload;

    let user = await User.findOne({ $or: [{ googleId }, { username: email }] });

    if (!user) {
      // Register new user via Google
      user = new User({
        username: email, // Use email as username
        googleId,
        role: 'Patient', // Defaults to Patient
      });
      await user.save();
      
      await AuditLog.create({
        userId: user._id,
        action: 'PROFILE_UPDATE',
        ipAddress: req.ip || req.connection.remoteAddress,
        details: 'Patient registered via Google OAuth',
      });
    } else if (!user.googleId) {
      // Link Google ID if email matches existing local account
      user.googleId = googleId;
      await user.save();
    }

    generateTokens(res, user._id, user.role);

    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN_SUCCESS',
      ipAddress: req.ip || req.connection.remoteAddress,
      details: 'User logged in via Google OAuth',
    });

    res.status(200).json({
      success: true,
      message: 'Google login successful',
      user: { id: user._id, username: user.username, role: user.role, mfaEnabled: !!user.mfaSecret },
    });
  } catch (error) {
    console.error('[Auth Controller - Google Login Error]', error);
    res.status(401).json({ success: false, error: 'Invalid Google token' });
  }
};



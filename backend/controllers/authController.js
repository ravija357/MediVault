const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');
const generateTokens = require('../utils/generateToken');
const { OAuth2Client } = require('google-auth-library');
const { authenticator } = require('otplib');
const qrcode = require('qrcode');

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

    // Check account lockout
    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(403).json({ success: false, error: 'Account temporarily locked due to too many failed attempts. Please try again later.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      user.loginAttempts += 1;
      if (user.loginAttempts >= 10) {
        user.lockUntil = Date.now() + 15 * 60 * 1000; // lock for 15 minutes
      }
      await user.save();

      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN_FAILED',
        ipAddress: req.ip || req.connection.remoteAddress,
        details: 'Invalid password',
      });
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Reset login attempts on success
    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();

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

/**
 * Setup TOTP MFA
 * Generates a secret and returns a QR code for Google Authenticator.
 * Does NOT save the secret to the DB until it is verified.
 */
exports.setupMfa = async (req, res) => {
  try {
    const user = req.user; // from protect middleware
    
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.username, 'MediVault', secret);
    
    const qrCodeUrl = await qrcode.toDataURL(otpauth);
    
    // We send the secret temporarily so the client can send it back upon first verification
    res.status(200).json({
      success: true,
      secret,
      qrCodeUrl,
    });
  } catch (error) {
    console.error('[Auth Controller - MFA Setup Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error during MFA setup' });
  }
};

/**
 * Verify TOTP MFA token
 * If valid, saves the secret (if first time) and logs audit event.
 */
exports.verifyMfa = async (req, res) => {
  try {
    const { token, tempSecret } = req.body;
    const user = req.user;

    if (!token) {
      return res.status(400).json({ success: false, error: 'MFA token is required' });
    }

    // Determine which secret to use
    // If user already has MFA enabled, use DB secret. Otherwise, use tempSecret.
    const secretToVerify = user.mfaSecret || tempSecret;

    if (!secretToVerify) {
      return res.status(400).json({ success: false, error: 'MFA secret is required for verification' });
    }

    const isValid = authenticator.verify({ token, secret: secretToVerify });

    if (!isValid) {
      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN_FAILED', // Treat as auth failure
        ipAddress: req.ip || req.connection.remoteAddress,
        details: 'Failed MFA verification',
      });
      return res.status(401).json({ success: false, error: 'Invalid MFA token' });
    }

    // If this was the first setup, save the secret to the user profile
    if (!user.mfaSecret) {
      user.mfaSecret = tempSecret;
      await user.save();
      
      await AuditLog.create({
        userId: user._id,
        action: 'PROFILE_UPDATE',
        ipAddress: req.ip || req.connection.remoteAddress,
        details: 'MFA configured successfully',
      });
    }

    res.status(200).json({ success: true, message: 'MFA verified successfully' });
  } catch (error) {
    console.error('[Auth Controller - MFA Verify Error]', error);
    res.status(500).json({ success: false, error: 'Internal server error during MFA verification' });
  }
};




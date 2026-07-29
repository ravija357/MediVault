const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');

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

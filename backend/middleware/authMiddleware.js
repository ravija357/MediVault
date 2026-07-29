const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to verify JWT tokens from cookies and attach user to request.
 */
exports.protect = async (req, res, next) => {
  let token = req.cookies.jwt_access;

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized, no token provided' });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_for_dev_only';
    const decoded = jwt.verify(token, jwtSecret);

    req.user = await User.findById(decoded.userId).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authorized, user not found' });
    }

    next();
  } catch (error) {
    console.error('[Auth Middleware - Verify Error]', error);
    res.status(401).json({ success: false, error: 'Not authorized, token failed' });
  }
};

/**
 * Middleware to enforce Role-Based Access Control (RBAC).
 * @param  {...string} roles - Allowed roles (e.g. 'Admin', 'Doctor')
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: `User role ${req.user ? req.user.role : 'Unknown'} is not authorized to access this route` });
    }
    next();
  };
};

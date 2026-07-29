const jwt = require('jsonwebtoken');

/**
 * Generates and attaches JWT Access and Refresh tokens with a 15-day lifetime.
 * (As per strict project baseline requirements)
 */
const generateTokens = (res, userId, role) => {
  const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_for_dev_only';
  
  const payload = { userId, role };

  // 15 days lifetime for both as requested
  const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: '15d' });
  const refreshToken = jwt.sign(payload, jwtSecret, { expiresIn: '15d' });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
  };

  res.cookie('jwt_access', accessToken, cookieOptions);
  res.cookie('jwt_refresh', refreshToken, cookieOptions);

  return { accessToken, refreshToken };
};

module.exports = generateTokens;

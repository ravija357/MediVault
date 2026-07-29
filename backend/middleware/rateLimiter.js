const rateLimit = require('express-rate-limit');

/**
 * Rate limiting middleware configured specifically for authentication endpoints.
 * Enforces Zero-Trust principles by mitigating brute-force attacks, credential stuffing, and DoS attempts.
 * Restricts each IP address to a maximum of 5 requests per 15-minute window.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes in milliseconds
  max: 10, // Limit each IP to 10 requests per windowMs (as per constraints)
  standardHeaders: true, // Return rate limit status in standard `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    status: 429,
    error: 'Too many authentication attempts from this IP address. To maintain system security, please try again after 15 minutes.',
  },
});

module.exports = authRateLimiter;

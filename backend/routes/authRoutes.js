const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('username')
      .isString()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be between 3 and 50 characters')
      .escape(),
    body('password')
      .isString()
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('username').isString().trim().notEmpty().withMessage('Username is required').escape(),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  authController.login
);

router.post(
  '/google-login',
  [body('token').isString().notEmpty().withMessage('Google ID token is required')],
  authController.googleLogin
);

// MFA Routes (Protected, required for Doctor and Admin roles usually, but setup can be generic)
// We use the authorize middleware to restrict setup to Doctor and Admin (Patient can optionally be included if needed)
router.post('/mfa/setup', protect, authorize('Doctor', 'Admin'), authController.setupMfa);

router.post(
  '/mfa/verify',
  protect,
  [
    body('token').isString().notEmpty().withMessage('MFA token is required'),
  ],
  authController.verifyMfa
);

module.exports = router;

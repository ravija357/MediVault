const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * Core User Schema adhering to Zero-Trust and strict validation models.
 * Strict schema option set to 'throw' to explicitly reject and throw an error
 * on any unmapped/unexpected fields, completely blocking Mass Assignment attacks.
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      index: true,
      minlength: [3, 'Username must be at least 3 characters long'],
      maxlength: [50, 'Username cannot exceed 50 characters'],
    },
    password: {
      type: String,
      required: [
        function () {
          return !this.googleId; // Password required only if not using Google OAuth
        },
        'Password is required for local authentication',
      ],
      minlength: [8, 'Password must be at least 8 characters long'],
    },
    googleId: {
      type: String,
      default: null,
      index: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['Patient', 'Doctor', 'Admin'],
        message: '{VALUE} is not a valid role. Allowed roles are: Patient, Doctor, Admin',
      },
      default: 'Patient',
      index: true,
    },
    mfaSecret: {
      type: String,
      default: null,
    },
    loginAttempts: {
      type: Number,
      required: true,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    // Strict schema constraints: 'throw' raises a Mongoose StrictModeError when arbitrary fields are passed
    strict: 'throw',
  }
);

/**
 * Pre-save hook that intercepts modified or new passwords and hashes them using bcrypt with salt factor 12.
 */
userSchema.pre('save', async function () {
  // Only hash the password if it has been modified or is newly created
  if (!this.isModified('password')) {
    return;
  }

  const SALT_FACTOR = 12;
  this.password = await bcrypt.hash(this.password, SALT_FACTOR);
});

/**
 * Helper instance method to securely compare candidate password against the stored bcrypt hash.
 * @param {string} candidatePassword - The plaintext password to verify against the hash.
 * @returns {Promise<boolean>} True if the password matches, false otherwise.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;

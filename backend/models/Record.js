const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Helper function to retrieve and validate the 32-byte hex encryption key from environment.
 * @returns {Buffer} 32-byte Buffer representing the AES-256 key.
 */
function getEncryptionKey() {
  const keyHex = process.env.ENCRYPTION_KEY;
  if (!keyHex || keyHex.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be defined in environment as a 32-byte (64 hex characters) string.');
  }
  return Buffer.from(keyHex, 'hex');
}

/**
 * Encrypts plaintext string using AES-256-GCM.
 * @param {string} plaintext - The text to encrypt.
 * @returns {string} Formatted string: ivHex:authTagHex:encryptedHex
 */
function encryptText(plaintext) {
  if (!plaintext || typeof plaintext !== 'string') return plaintext;

  // Check if already in encrypted format (24-char hex iv : 32-char hex authTag : hex ciphertext)
  const parts = plaintext.split(':');
  if (parts.length === 3 && parts[0].length === 24 && parts[1].length === 32) {
    return plaintext; // Already encrypted
  }

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // 12 bytes recommended for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts structured string format (ivHex:authTagHex:encryptedHex) back to plaintext using AES-256-GCM.
 * @param {string} ciphertext - The formatted string to decrypt.
 * @returns {string} Plaintext string or original string if not in encrypted format.
 */
function decryptText(ciphertext) {
  if (!ciphertext || typeof ciphertext !== 'string') return ciphertext;

  const parts = ciphertext.split(':');
  if (parts.length !== 3 || parts[0].length !== 24 || parts[1].length !== 32) {
    // Not in expected iv:authTag:ciphertext format (e.g. unencrypted initial memory object)
    return ciphertext;
  }

  const [ivHex, authTagHex, encryptedHex] = parts;

  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);

    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('[MediVault Security] Decryption error (possible data corruption or key mismatch):', err.message);
    throw new Error('Failed to decrypt protected record data.');
  }
}

/**
 * Medical Record Schema adhering to Zero-Trust architecture and strict field validation.
 */
const recordSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'patientId is required'],
      index: true,
    },
    diagnosisNotes: {
      type: String,
      required: [true, 'diagnosisNotes is required'],
    },
    labStatus: {
      type: String,
      required: [true, 'labStatus is required'],
      enum: {
        values: ['Pending', 'Completed', 'Flagged', 'Cancelled'],
        message: '{VALUE} is not a valid lab status.',
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    strict: 'throw',
  }
);

/**
 * Pre-save Mongoose hook using native Node.js 'crypto' module to encrypt 'diagnosisNotes'
 * using AES-256-GCM before writing to MongoDB.
 */
recordSchema.pre('save', function (next) {
  if (this.isModified('diagnosisNotes') && this.diagnosisNotes) {
    try {
      this.diagnosisNotes = encryptText(this.diagnosisNotes);
    } catch (err) {
      return next(err);
    }
  }
  next();
});

/**
 * Pre-findOneAndUpdate Mongoose hook to encrypt diagnosisNotes if modified via query update.
 */
recordSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update && update.diagnosisNotes) {
    try {
      update.diagnosisNotes = encryptText(update.diagnosisNotes);
    } catch (err) {
      return next(err);
    }
  }
  if (update && update.$set && update.$set.diagnosisNotes) {
    try {
      update.$set.diagnosisNotes = encryptText(update.$set.diagnosisNotes);
    } catch (err) {
      return next(err);
    }
  }
  next();
});

/**
 * Post-init Mongoose hook (triggered when a document is instantiated from MongoDB database query).
 * Automatically decrypts diagnosisNotes when safely fetched by an authorized session.
 */
recordSchema.post('init', function (doc) {
  if (doc && doc.diagnosisNotes) {
    doc.diagnosisNotes = decryptText(doc.diagnosisNotes);
  }
});

/**
 * Post-save hook to ensure the in-memory document instance returns plaintext immediately after save.
 */
recordSchema.post('save', function (doc) {
  if (doc && doc.diagnosisNotes) {
    doc.diagnosisNotes = decryptText(doc.diagnosisNotes);
  }
});

/**
 * After-find hooks (`find` and `findOne`) to automatically decrypt diagnosisNotes
 * across multiple retrieved records or lean queries.
 */
recordSchema.post('find', function (docs) {
  if (!docs || !Array.isArray(docs)) return;
  for (const doc of docs) {
    if (doc && doc.diagnosisNotes) {
      doc.diagnosisNotes = decryptText(doc.diagnosisNotes);
    }
  }
});

recordSchema.post('findOne', function (doc) {
  if (doc && doc.diagnosisNotes) {
    doc.diagnosisNotes = decryptText(doc.diagnosisNotes);
  }
});

const Record = mongoose.model('Record', recordSchema);

module.exports = Record;

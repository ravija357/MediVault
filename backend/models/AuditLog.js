const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Could be null for failed logins of non-existent users
    },
    action: {
      type: String,
      required: true,
      enum: ['LOGIN_SUCCESS', 'LOGIN_FAILED', 'PROFILE_UPDATE', 'APPOINTMENT_BOOKED', 'PRESCRIPTION_ADDED', 'RECORD_ACCESSED'],
    },
    ipAddress: {
      type: String,
      required: true,
    },
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    strict: 'throw',
  }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;

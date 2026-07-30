require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRateLimiter = require('./middleware/rateLimiter');
const User = require('./models/User');
const Record = require('./models/Record');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const app = express();

// Security Middleware Configuration
app.use(helmet()); // Secure HTTP headers
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
// Restrict incoming JSON payload size to 10kb to mitigate denial-of-service (DoS) payload attacks
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser()); // Parse Cookie header and populate req.cookies
app.use(mongoSanitize()); // Prevent NoSQL Injection attacks

const authRoutes = require('./routes/authRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');

// Mount rate limiting specifically on authentication endpoints to prevent brute force & credential stuffing
app.use('/api/auth', authRateLimiter);
app.use('/api/auth', authRoutes);

app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);

/**
 * Health Check and Security Configuration Status Endpoint
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'secure',
    service: 'MediVault API',
    timestamp: new Date().toISOString(),
    securityModules: {
      rateLimiter: 'active (max 5 requests per 15 minutes on /api/auth)',
      strictSchemas: 'active (Mass Assignment protection with strict throw)',
      fieldEncryption: 'active (Record diagnosisNotes via AES-256-GCM)',
      passwordHashing: 'active (User password via bcrypt salt factor 12)',
    },
  });
});

/**
 * Dummy auth route to verify rate limiter behavior during local testing
 */
app.post('/api/auth/login-test', (req, res) => {
  res.status(200).json({ message: 'Auth endpoint reached under rate limit window.' });
});

const PORT = process.env.PORT || 5000;

/**
 * Orchestrates database connection establishing and server listener setup,
 * emitting explicit configuration feedback upon launch.
 */
async function startServer() {
  try {
    const dbConnection = await connectDB();
    const server = app.listen(PORT, () => {
      console.log('\n==================================================');
      console.log(`[MediVault Server] Secure API running on port: ${PORT}`);
      console.log(`[MediVault Server] Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('[MediVault Server] Zero-Trust Security Modules Orchestrated:');
      console.log(`  ✔ Database Connection: ${dbConnection ? 'ACTIVE' : 'SKIPPED (development mode)'}`);
      console.log('  ✔ Bcrypt Password Hashing (Salt Factor 12): ACTIVE');
      console.log('  ✔ AES-256-GCM Field Encryption Hook: ACTIVE');
      console.log('  ✔ Express Auth Rate Limiter (5 req/15m): ACTIVE');
      console.log('==================================================\n');
    });
    return server;
  } catch (err) {
    console.error('[MediVault Server] Initialization failed:', err.message);
    process.exitCode = 1;
  }
}

// Start server if executed directly (permits module export for testing without opening port conflicts)
if (require.main === module) {
  startServer();
}

module.exports = app;

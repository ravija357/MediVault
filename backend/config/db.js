const mongoose = require('mongoose');

/**
 * Global caching pattern for Mongoose connection.
 * This prevents connection pooling fragmentation across hot reloads, serverless invocations,
 * or repeated local testing cycles.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Connects to MongoDB Atlas using Mongoose and caches the connection instance globally.
 * @returns {Promise<typeof mongoose>} The connected Mongoose instance.
 */
async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Please define the MONGODB_URI environment variable inside .env');
    }

    console.warn('[MediVault DB] No MONGODB_URI provided; continuing without database connection in development mode.');
    return null;
  }

  // If a cached connection exists and is ready, return it immediately
  if (cached.conn) {
    return cached.conn;
  }

  // If no connection promise is currently in flight, initiate a new connection
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      console.log(`[MediVault DB] Successfully connected to MongoDB cluster: ${mongooseInstance.connection.host}`);
      return mongooseInstance;
    }).catch((err) => {
      cached.promise = null; // Reset cached promise on failure so subsequent calls can retry
      console.error('[MediVault DB] Connection error:', err.message);
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

module.exports = connectDB;

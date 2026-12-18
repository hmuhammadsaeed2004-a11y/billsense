import mongoose from 'mongoose';

const cached = globalThis.__billsenseMongoose || { conn: null, promise: null };
globalThis.__billsenseMongoose = cached;

/**
 * Connects to MongoDB Atlas using a cached serverless connection
 * so hot reloads and serverless invocations reuse the same pool.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(uri, opts).then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

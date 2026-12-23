import mongoose from 'mongoose';

// Cache the connection across serverless invocations (Vercel reuses warm containers)
const cached = globalThis.__mongo || (globalThis.__mongo = { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set');
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB || 'doc_assistant',
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

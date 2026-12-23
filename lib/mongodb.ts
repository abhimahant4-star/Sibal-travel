import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalCache = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = (globalCache._mongoose ??= { conn: null, promise: null });

/** One shared connection per server process; survives hot reloads. */
export async function connectDB() {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.");
  cache.promise ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  if (mongoose.connection.readyState !== 1) {
    cache.promise = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
    cache.conn = await cache.promise;
  }
  return cache.conn;
}

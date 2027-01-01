import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

const cached = global.__mongooseCache ?? { conn: null, promise: null };
global.__mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  const readyState = mongoose.connection.readyState;
  if (readyState === 1) {
    return mongoose;
  }

  // Clear stale resolved promise if connection dropped or closed
  if (readyState === 0 || readyState === 3) {
    cached.promise = null;
    cached.conn = null;
  }

  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/isopharmacy";
  const dbName = process.env.MONGODB_DB_NAME || undefined;

  if (!cached.promise) {
    mongoose.set("strictQuery", true);
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        maxPoolSize: 20,
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 45000,
        retryWrites: true,
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }
}

/**
 * Runs an operation inside a MongoDB transaction when supported (replica set / Atlas).
 * Falls back cleanly to a non-transactional execution on standalone MongoDB instances
 * (common in local dev), while keeping atomic document updates intact.
 */
export async function withOptionalTransaction<T>(
  work: (session: mongoose.ClientSession | null) => Promise<T>
): Promise<T> {
  await connectDB();
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    const code = (err as { code?: number })?.code;
    const isStandaloneUnsupported =
      code === 20 ||
      message.includes("Transaction numbers are only allowed on a replica set") ||
      message.includes("does not support retryable writes");
    if (isStandaloneUnsupported) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
}

export function toObjectId(id: string | mongoose.Types.ObjectId): mongoose.Types.ObjectId {
  if (id instanceof mongoose.Types.ObjectId) return id;
  return new mongoose.Types.ObjectId(id);
}

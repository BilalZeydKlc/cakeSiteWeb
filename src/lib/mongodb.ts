import mongoose from 'mongoose';

let cached = (global as Record<string, unknown>)._mongooseCache as {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
} | undefined;

if (!cached) {
    cached = { conn: null, promise: null };
    (global as Record<string, unknown>)._mongooseCache = cached;
}

export default async function connectDB(): Promise<typeof mongoose> {
    if (cached!.conn) {
        return cached!.conn;
    }

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('Please define the MONGODB_URI environment variable');
    }

    if (!cached!.promise) {
        cached!.promise = mongoose.connect(uri);
    }

    cached!.conn = await cached!.promise;
    return cached!.conn;
}

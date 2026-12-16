import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/autoprofi');
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    console.error('[MongoDB] Make sure MongoDB is running or start it with Docker: "docker compose up -d mongodb"');
    // We don't exit process immediately so server can return 503 or informative messages if DB is reconnecting
    return null;
  }
};

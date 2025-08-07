import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;
if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: Promise<typeof mongoose> | undefined;
}

if (!global.mongooseCache) {
  mongoose.connection.on('connected', () => {
    console.log('✅ Mongoose connection established successfully');
    console.log(`🌐 Connected to database: ${mongoose.connection.name}`);
  });
  
  mongoose.connection.on('error', (err) => {
    console.error('❌ Mongoose connection error:', err);
  });
  
  mongoose.connection.on('disconnected', () => {
    console.log('⚠️ Mongoose connection disconnected');
  });
  
  global.mongooseCache = mongoose.connect(MONGODB_URI).then(() => {
    console.log('🔄 Mongoose connection process started');
    return mongoose;
  });
}

export default mongoose;

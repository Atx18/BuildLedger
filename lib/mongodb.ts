
import { MongoClient } from "mongodb";

const uri: string = process.env.MONGODB_URI!
let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!uri) {
  throw new Error("Please define the MONGO_URI environment variable");
}

if (process.env.NODE_ENV === "development") {
  // In dev, use a global variable so we don’t create many connections on hot reload.
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };
  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect().then(client => {
      console.log("✅ MongoDB connection established via MongoClient");
      return client;
    }).catch(err => {
      console.error("❌ MongoDB connection error via MongoClient:", err);
      throw err;
    });
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect().then(client => {
    console.log("✅ MongoDB connection established via MongoClient (production)");
    return client;
  }).catch(err => {
    console.error("❌ MongoDB connection error via MongoClient (production):", err);
    throw err;
  });
}

export default clientPromise;
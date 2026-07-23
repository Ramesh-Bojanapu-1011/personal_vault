import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

const uri = process.env.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

try {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
  clientPromise
    .then((data) => data.db())
    .then((db) => console.log("Connected to MongoDB:", db.databaseName));
} catch (error) {
  console.error("Failed to connect to MongoDB:", error);
  throw error;
}

export default clientPromise;

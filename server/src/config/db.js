import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer;

export async function connectDb(uri = process.env.MONGO_URI) {
  let connectionUri = uri;

  if (!connectionUri && process.env.NODE_ENV !== 'production') {
    memoryServer = await MongoMemoryServer.create();
    connectionUri = memoryServer.getUri();
    console.log('Using in-memory MongoDB for local development');
  }

  if (!connectionUri) {
    throw new Error('MONGO_URI is required');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(connectionUri);
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}

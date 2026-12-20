import mongoose from 'mongoose';
import dns from 'node:dns';

function configureMongoDns() {
  const uri = process.env.MONGODB_URI || '';
  const servers = (process.env.MONGODB_DNS_SERVERS || '')
    .split(',')
    .map((server) => server.trim())
    .filter(Boolean);

  if (uri.startsWith('mongodb+srv://') && servers.length > 0) {
    // This only changes DNS resolution inside this Node.js process.
    dns.setServers(servers);
  }
}

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  configureMongoDns();
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  return mongoose.connection;
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}

import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
    if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL) {
      throw new Error('CLIENT_URL is required in production.');
    }
    await connectDB();
    console.log('MongoDB connection established.');

    const server = app.listen(port, () => {
      console.log(`Cognifyz TaskHub API listening on port ${port}.`);
    });

    server.once('error', (error) => {
      // Log only the system error code; never include request or environment data.
      console.error(`Express could not start listening (${error.code || error.name || 'server error'}).`);
      process.exit(1);
    });

    function shutdown(signal) {
      console.log(`${signal} received; closing server.`);
      server.close(() => process.exit(0));
    }

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    // Driver errors can contain the MongoDB URI, so never print them here.
    const reason = ['JWT_SECRET is not configured.', 'CLIENT_URL is required in production.', 'MONGODB_URI is not configured.'].includes(error.message)
      ? error.message
      : `Connection attempt failed (${error.name || 'MongoDB error'}).`;
    console.error(`API startup stopped: ${reason}`);
    process.exitCode = 1;
  }
}

startServer();

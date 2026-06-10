import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { config } from './config/index.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { registerSocketHandlers } from './modules/sockets/socket.handler.js';
import type { ClientToServerEvents, ServerToClientEvents } from './types/index.js';

const app = createApp();
const server = http.createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: config.corsOrigin,
    credentials: true,
  },
});

registerSocketHandlers(io);

async function start(): Promise<void> {
  try {
    await connectDatabase();
    server.listen(config.port, () => {
      console.log(`Server running on port ${config.port} [${config.nodeEnv}]`);
    });
  } catch {
    console.error('Server: startup aborted because the database is unavailable');
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  }
}

start();

export { io };

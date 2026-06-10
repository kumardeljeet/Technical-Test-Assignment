import type { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';
import type { JwtPayload, ClientToServerEvents, ServerToClientEvents } from '../../types/index.js';
import { messagesService } from '../messages/messages.service.js';
import { conversationsService } from '../conversations/conversations.service.js';

export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents> & {
  data: { user: JwtPayload };
};

// In-memory presence tracking
const onlineUsers = new Map<string, { socketId: string; connectedAt: Date }>();
const lastSeen = new Map<string, Date>();

export function socketAuthMiddleware(socket: AppSocket, next: (err?: Error) => void): void {
  const token =
    (socket.handshake.auth?.token as string | undefined) ||
    socket.handshake.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    next(new Error('Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret) as JwtPayload;
    socket.data.user = payload;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
}

export function registerSocketHandlers(io: import('socket.io').Server): void {
  io.use(socketAuthMiddleware as never);

  io.on('connection', (rawSocket) => {
    const socket = rawSocket as AppSocket;
    const { userId } = socket.data.user;

    // Send the newly-connected client a snapshot of everyone already online.
    // Without this, a client only learns about users who connect *after* it,
    // so it sees already-online users as offline. Emitted before adding self,
    // so the snapshot naturally excludes the current user.
    for (const onlineUserId of onlineUsers.keys()) {
      socket.emit('user_online', { userId: onlineUserId });
    }

    onlineUsers.set(userId, { socketId: socket.id, connectedAt: new Date() });
    lastSeen.delete(userId);

    io.emit('user_online', { userId });

    socket.on('join_conversation', async (conversationId) => {
      try {
        await conversationsService.assertParticipant(conversationId, userId);
        socket.join(`conversation:${conversationId}`);
      } catch (err) {
        console.error('[socket] join_conversation failed:', err);
      }
    });

    socket.on('send_message', async ({ conversationId, content }) => {
      try {
        await conversationsService.assertParticipant(conversationId, userId);
        const message = await messagesService.send(conversationId, userId, content);

        socket.join(`conversation:${conversationId}`);
        io.to(`conversation:${conversationId}`).emit('receive_message', message);
      } catch (err) {
        console.error('[socket] send_message failed:', err);
      }
    });

    socket.on('mark_read', async ({ conversationId, messageId }) => {
      try {
        const result = await messagesService.markRead(conversationId, userId, messageId);
        io.to(`conversation:${conversationId}`).emit('message_read', result);
      } catch (err) {
        console.error('[socket] mark_read failed:', err);
      }
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      const seenAt = new Date();
      lastSeen.set(userId, seenAt);
      io.emit('user_offline', { userId, lastSeen: seenAt.toISOString() });
    });
  });
}

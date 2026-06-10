# Chat Application

Real-time messaging with JWT auth, direct and group chats, read receipts, and online presence.

## Structure

```
ChatApplication/
├── backend/     # Express + Prisma + Socket.IO
├── frontend/    # React + Vite
└── README.md
```

## Prerequisites

- Node.js 20+
- PostgreSQL
- npm

## Setup

### 1. Database

Create a PostgreSQL database and set the connection string in `backend/.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/chatdb"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL username and password

npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Runs at http://localhost:4000

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Runs at http://localhost:5173

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/refresh` | Refresh tokens |
| GET | `/api/users` | List users |
| GET | `/api/users/:id` | Get user |
| POST | `/api/conversations` | Create chat/group |
| GET | `/api/conversations` | List conversations |
| GET | `/api/conversations/:id` | Get conversation |
| GET | `/api/messages/:conversationId` | Paginated messages |
| POST | `/api/messages/:conversationId` | Send message |
| POST | `/api/messages/:conversationId/read` | Mark as read |

## Socket events

**Client → Server:** `send_message`, `mark_read`, `join_conversation`  
**Server → Client:** `receive_message`, `message_read`, `user_online`, `user_offline`

Pass the JWT via `auth.token` when connecting.

## Environment variables

**Backend** (`backend/.env`): `DATABASE_URL`, `PORT`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`

**Frontend** (`frontend/.env`): `VITE_API_URL`, `VITE_SOCKET_URL`

## Scripts

**Backend:** `dev`, `build`, `start`, `db:migrate`, `db:studio`  
**Frontend:** `dev`, `build`, `preview`

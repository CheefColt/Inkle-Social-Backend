# 🚀 Inkle Social - Production-Grade Social Activity Feed

A modern, scalable social networking platform with **real-time activity feeds**, intelligent activity grouping, and role-based access control built with TypeScript, Node.js, PostgreSQL, Redis, and WebSockets.

## ✨ Unique Features That Stand Out

### 🎯 **Advanced Features**
- ✅ **Real-Time Updates** with WebSocket (Socket.io)
- ✅ **Intelligent Activity Grouping** ("John and 5 others liked your post")
- ✅ **Redis Caching** for high-performance feeds
- ✅ **Granular Permissions** (Public, Followers-Only, Private posts)
- ✅ **Sophisticated Block System** with mutual invisibility
- ✅ **Comprehensive Admin System** with audit trails
- ✅ **Clean Architecture** with layered design (Controller → Service → Repository)
- ✅ **Production-Ready** with Docker, logging, error handling

### 🏗️ **Architecture Highlights**
- **TypeScript** for type safety
- **Prisma ORM** with PostgreSQL
- **Redis** for caching and performance
- **Socket.io** for real-time features
- **JWT Authentication** with refresh tokens
- **Role-Based Access Control** (User, Admin, Owner)
- **Soft Deletes** with recovery options

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Features](#features)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Deployment](#deployment)

## 🛠️ Prerequisites

- Node.js >= 18.x
- PostgreSQL >= 14.x
- Redis >= 7.x
- npm or yarn

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```powershell
# Clone and navigate
cd c:\Users\gajul\Desktop\InkleSocial

# Start all services (PostgreSQL + Redis + App)
docker-compose up -d

# The API will be available at http://localhost:3000
```

### Option 2: Local Development

#### 1. Install Dependencies

```powershell
npm install
```

#### 2. Setup Environment

```powershell
# Copy environment file
cp .env.example .env

# Edit .env and update database credentials if needed
```

#### 3. Start PostgreSQL and Redis

**Using Docker:**
```powershell
docker-compose up -d postgres redis
```

**Or install locally:**
- PostgreSQL: https://www.postgresql.org/download/
- Redis: https://redis.io/docs/install/

#### 4. Setup Database

```powershell
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with demo data
npm run prisma:seed
```

#### 5. Start Development Server

```powershell
npm run dev
```

The server will start at `http://localhost:3000`

## 🎯 Features

### Core Features

#### 👤 **User Management**
- User registration and login
- JWT authentication with refresh tokens
- Profile management (bio, avatar, etc.)
- User search functionality
- Role-based access (User, Admin, Owner)

#### 📝 **Posts**
- Create, read, update, delete posts
- Post visibility levels (Public, Followers-Only, Private)
- Personal feed with followed users' posts
- User-specific post lists
- Rich text content support (up to 5000 characters)

#### ❤️ **Likes**
- Like/unlike posts
- Like count tracking
- User's liked posts history
- Real-time like notifications

#### 👥 **Follow System**
- Follow/unfollow users
- Followers and following lists
- Follower count tracking
- Follow-based feed filtering

#### 🚫 **Block System**
- Block/unblock users
- Mutual invisibility (ghost mode)
- Automatic unfollow on block
- Blocked users list

#### 📊 **Activity Feed**
- Real-time activity updates
- Intelligent activity grouping
- Activity types:
  - Post created
  - Post liked/unliked
  - User followed/unfollowed
  - Post deleted (by admin)
  - User deleted (by admin)
- Filtered by blocked users
- Cached for performance

#### 👨‍💼 **Admin Features**
- Delete user profiles
- Delete posts
- Delete likes
- View all admin actions (audit trail)
- System statistics
- Reason tracking for all actions

#### 👑 **Owner Features**
- All admin capabilities
- Promote users to admin
- Demote admins to users
- Cannot be deleted

### Technical Features

- **Real-Time Communication**: WebSocket-based live updates
- **Caching**: Redis caching for activity feeds
- **Rate Limiting**: Protection against abuse
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Structured error responses
- **Logging**: Winston-based logging system
- **Security**: Helmet.js, CORS, password hashing
- **Type Safety**: Full TypeScript coverage
- **Clean Code**: ESLint + Prettier

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer {accessToken}
```

### Posts

#### Create Post
```http
POST /posts
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "This is my post!",
  "visibility": "PUBLIC" // or "FOLLOWERS_ONLY", "PRIVATE"
}
```

#### Get Feed
```http
GET /posts/feed?page=1&limit=20
Authorization: Bearer {accessToken}
```

#### Get All Posts
```http
GET /posts?page=1&limit=20
```

#### Get Post
```http
GET /posts/{postId}
```

#### Update Post
```http
PUT /posts/{postId}
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "Updated content",
  "visibility": "FOLLOWERS_ONLY"
}
```

#### Delete Post
```http
DELETE /posts/{postId}
Authorization: Bearer {accessToken}
```

### Likes

#### Like Post
```http
POST /likes/{postId}
Authorization: Bearer {accessToken}
```

#### Unlike Post
```http
DELETE /likes/{postId}
Authorization: Bearer {accessToken}
```

#### Get Post Likes
```http
GET /likes/{postId}
Authorization: Bearer {accessToken}
```

### Follows

#### Follow User
```http
POST /follows/{userId}
Authorization: Bearer {accessToken}
```

#### Unfollow User
```http
DELETE /follows/{userId}
Authorization: Bearer {accessToken}
```

#### Get Followers
```http
GET /follows/{userId}/followers?page=1&limit=20
```

#### Get Following
```http
GET /follows/{userId}/following?page=1&limit=20
```

### Blocks

#### Block User
```http
POST /blocks/{userId}
Authorization: Bearer {accessToken}
```

#### Unblock User
```http
DELETE /blocks/{userId}
Authorization: Bearer {accessToken}
```

#### Get Blocked Users
```http
GET /blocks
Authorization: Bearer {accessToken}
```

### Activities

#### Get Activity Feed
```http
GET /activities?page=1&limit=20
Authorization: Bearer {accessToken}
```

#### Get Grouped Activities
```http
GET /activities/grouped?page=1&limit=20
Authorization: Bearer {accessToken}
```

### Admin (Requires Admin/Owner Role)

#### Delete User
```http
DELETE /admin/users/{userId}
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "reason": "Violation of terms"
}
```

#### Delete Post
```http
DELETE /admin/posts/{postId}
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "reason": "Inappropriate content"
}
```

#### Get Admin Actions
```http
GET /admin/actions?page=1&limit=20
Authorization: Bearer {accessToken}
```

#### Get System Stats
```http
GET /admin/stats
Authorization: Bearer {accessToken}
```

### Owner Only

#### Promote to Admin
```http
POST /auth/promote-admin
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "userId": "user_id_here"
}
```

#### Demote Admin
```http
POST /auth/demote-admin
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "userId": "admin_id_here"
}
```

## 🔌 WebSocket Events

### Connect
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

### Subscribe to Activities
```javascript
socket.emit('activity:subscribe');

socket.on('activity:new', (activity) => {
  console.log('New activity:', activity);
});

socket.on('activity:grouped', (groupedActivity) => {
  console.log('Grouped activity:', groupedActivity);
});
```

### Listen to Events
```javascript
socket.on('post:liked', (data) => {
  console.log('Post liked:', data);
});

socket.on('user:followed', (data) => {
  console.log('New follower:', data);
});

socket.on('post:deleted', (data) => {
  console.log('Post deleted:', data);
});
```

## 🗄️ Database Schema

### Core Tables
- **users** - User accounts with roles
- **posts** - User posts with visibility
- **likes** - Post likes
- **follows** - User follow relationships
- **blocks** - User block relationships
- **activities** - Activity feed entries
- **admin_actions** - Audit trail for admin actions
- **refresh_tokens** - JWT refresh tokens

See `prisma/schema.prisma` for detailed schema.

## 🔐 Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/inkle_social

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=30d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Pagination
DEFAULT_PAGE_SIZE=20
MAX_PAGE_SIZE=100

# Cache
ACTIVITY_FEED_CACHE_TTL=300

# WebSocket
SOCKET_IO_CORS_ORIGIN=http://localhost:3000
```

## 🧪 Testing

```powershell
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📦 Project Structure

```
inkle-social/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts            # Seed data
├── src/
│   ├── config/            # Configuration files
│   ├── controllers/       # Request handlers
│   ├── services/          # Business logic
│   ├── repositories/      # Data access layer
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   ├── types/             # TypeScript types
│   ├── app.ts             # Express app setup
│   ├── server.ts          # Server entry point
│   └── socket.ts          # WebSocket server
├── docker-compose.yml     # Docker services
├── Dockerfile             # App container
├── package.json
└── tsconfig.json
```

## 🚢 Deployment

### Using Docker

```powershell
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Manual Deployment

1. Set production environment variables
2. Build TypeScript: `npm run build`
3. Run migrations: `npm run prisma:migrate`
4. Start server: `npm start`

## 📊 Demo Credentials

After running seed script:

- **Owner**: `owner@inklesocial.com` / `owner123`
- **Admin**: `admin1@inklesocial.com` / `admin123`
- **Users**: `user1@inklesocial.com` / `user1123` (user1-user10)

## 🎨 Unique Differentiators

1. **Real-Time Activity Feed** - Live updates via WebSocket
2. **Intelligent Grouping** - "John and 5 others" style notifications
3. **Redis Caching** - High-performance feed delivery
4. **Clean Architecture** - Proper separation of concerns
5. **Production-Ready** - Logging, error handling, Docker
6. **Comprehensive Auth** - JWT with refresh tokens
7. **Granular Permissions** - Post-level visibility control
8. **Audit Trail** - Complete admin action history
9. **Soft Deletes** - Data recovery capability
10. **Block System** - Ghost mode invisibility

## 📝 License

MIT

## 🤝 Contributing

This is an assignment project for Inkle.

---

Built with ❤️ using TypeScript, Node.js, PostgreSQL, Redis, and Socket.io

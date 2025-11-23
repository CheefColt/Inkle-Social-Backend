# Inkle Social - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────────┐  │
│  │   Web App    │  │  Mobile App  │  │   Postman/cURL     │  │
│  │   (React)    │  │  (React Nat.)│  │   (API Testing)    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬──────────┘  │
│         │                 │                      │              │
│         └─────────────────┴──────────────────────┘              │
│                           │                                     │
└───────────────────────────┼─────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │   HTTP/REST + WSS     │
                └───────────┬───────────┘
                            │
┌───────────────────────────┼─────────────────────────────────────┐
│                    APPLICATION LAYER                            │
│  ┏━━━━━━━━━━━━━━━━━━━━━━━┻━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │
│  ┃            Node.js + Express + Socket.io                 ┃  │
│  ┃                    (TypeScript)                          ┃  │
│  ┗━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │
│                            │                                     │
│  ┌─────────────────────────┴───────────────────────────┐        │
│  │              MIDDLEWARE LAYER                       │        │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────────┐ │        │
│  │  │   Auth   │ │  CORS    │ │   Rate Limiter     │ │        │
│  │  │  (JWT)   │ │ Helmet   │ │   Validator        │ │        │
│  │  └──────────┘ └──────────┘ └────────────────────┘ │        │
│  └─────────────────────────┬───────────────────────────┘        │
│                            │                                     │
│  ┌─────────────────────────┴───────────────────────────┐        │
│  │             CONTROLLERS LAYER                       │        │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐ │        │
│  │  │ Auth │ │ User │ │ Post │ │ Like │ │  Admin   │ │        │
│  │  │ Ctrl │ │ Ctrl │ │ Ctrl │ │ Ctrl │ │   Ctrl   │ │        │
│  │  └───┬──┘ └───┬──┘ └───┬──┘ └───┬──┘ └────┬─────┘ │        │
│  └──────┼────────┼────────┼────────┼─────────┼─────────┘        │
│         │        │        │        │         │                  │
│  ┌──────┴────────┴────────┴────────┴─────────┴─────────┐        │
│  │              SERVICES LAYER (Business Logic)        │        │
│  │  ┌───────────┐ ┌───────────┐ ┌──────────────────┐ │        │
│  │  │   Auth    │ │   Post    │ │    Activity      │ │        │
│  │  │  Service  │ │  Service  │ │     Service      │ │        │
│  │  └─────┬─────┘ └─────┬─────┘ └────────┬─────────┘ │        │
│  │        │             │                 │           │        │
│  │  ┌─────┴─────┐ ┌─────┴─────┐  ┌───────┴─────────┐ │        │
│  │  │   Like    │ │  Follow   │  │      Block      │ │        │
│  │  │  Service  │ │  Service  │  │     Service     │ │        │
│  │  └─────┬─────┘ └─────┬─────┘  └────────┬────────┘ │        │
│  └────────┼─────────────┼─────────────────┼──────────┘        │
│           │             │                 │                    │
│  ┌────────┴─────────────┴─────────────────┴──────────┐        │
│  │         REPOSITORIES LAYER (Data Access)          │        │
│  │  ┌──────────┐ ┌──────────┐ ┌───────────────────┐ │        │
│  │  │   User   │ │   Post   │ │     Activity      │ │        │
│  │  │   Repo   │ │   Repo   │ │      Repo         │ │        │
│  │  └────┬─────┘ └────┬─────┘ └─────────┬─────────┘ │        │
│  │       │            │                  │           │        │
│  │  ┌────┴─────┐ ┌────┴─────┐  ┌────────┴────────┐  │        │
│  │  │  Like    │ │  Follow  │  │      Block      │  │        │
│  │  │  Repo    │ │  Repo    │  │      Repo       │  │        │
│  │  └────┬─────┘ └────┬─────┘  └─────────┬───────┘  │        │
│  └───────┼────────────┼──────────────────┼──────────┘        │
│          │            │                  │                    │
└──────────┼────────────┼──────────────────┼────────────────────┘
           │            │                  │
           └────────────┴──────────────────┘
                        │
┌───────────────────────┼─────────────────────────────────────────┐
│                  DATA LAYER                                     │
│                       │                                         │
│  ┌────────────────────┴──────────────────────┐                 │
│  │           Prisma ORM (Query Builder)      │                 │
│  └────────────────────┬──────────────────────┘                 │
│                       │                                         │
│         ┌─────────────┴──────────────┐                         │
│         │                            │                         │
│  ┌──────┴──────┐              ┌──────┴──────┐                 │
│  │ PostgreSQL  │              │    Redis    │                 │
│  │             │              │             │                 │
│  │  - Users    │              │  - Caching  │                 │
│  │  - Posts    │              │  - Sessions │                 │
│  │  - Likes    │              │  - Feed     │                 │
│  │  - Follows  │              │             │                 │
│  │  - Blocks   │              │             │                 │
│  │  - Activity │              │             │                 │
│  └─────────────┘              └─────────────┘                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Request Flow

### 1. REST API Request Flow

```
User → HTTP Request → Express Middleware (Auth, Validation)
  → Controller (HTTP Handler)
    → Service (Business Logic)
      → Repository (Data Access)
        → Prisma ORM
          → PostgreSQL / Redis
      ← Repository
    ← Service
  ← Controller (JSON Response)
← User
```

### 2. WebSocket Event Flow

```
User → WebSocket Connect → Socket.io (Auth Middleware)
  → Subscribe to Activity Feed
  → Server Event Triggered (New Post/Like/Follow)
    → Service Emits Event
      → WebSocket Server Broadcasts
        → Connected Clients Receive Real-Time Update
```

## 📊 Database Schema

```
┌─────────────────┐       ┌─────────────────┐
│     Users       │       │     Posts       │
├─────────────────┤       ├─────────────────┤
│ id (PK)        │◄──────┤ authorId (FK)   │
│ email          │       │ content         │
│ username       │       │ visibility      │
│ password       │       │ isDeleted       │
│ role           │       │ deletedBy       │
│ isActive       │       └─────────────────┘
│ deletedAt      │              │
└─────────────────┘              │
        │                        │
        │ ┌──────────────────────┘
        │ │
        │ │  ┌─────────────────┐
        │ └──┤     Likes       │
        │    ├─────────────────┤
        │    │ id (PK)        │
        └───►│ userId (FK)    │
             │ postId (FK)    │
             └─────────────────┘
        
┌─────────────────┐       ┌─────────────────┐
│    Follows      │       │     Blocks      │
├─────────────────┤       ├─────────────────┤
│ id (PK)        │       │ id (PK)        │
│ followerId (FK)│       │ blockerId (FK) │
│ followingId(FK)│       │ blockedId (FK) │
└─────────────────┘       └─────────────────┘

┌─────────────────┐       ┌─────────────────┐
│   Activities    │       │  AdminActions   │
├─────────────────┤       ├─────────────────┤
│ id (PK)        │       │ id (PK)        │
│ type           │       │ adminId (FK)   │
│ actorId (FK)   │       │ action         │
│ postId (FK)    │       │ targetType     │
│ likeId (FK)    │       │ targetId       │
│ followId (FK)  │       │ reason         │
│ metadata       │       │ metadata       │
└─────────────────┘       └─────────────────┘
```

## 🎯 Key Design Patterns

### 1. **Repository Pattern**
- Abstracts data access layer
- Easy to test and mock
- Separates business logic from DB queries

### 2. **Service Layer Pattern**
- Encapsulates business logic
- Reusable across controllers
- Single responsibility principle

### 3. **Dependency Injection**
- Services instantiate repositories
- Controllers instantiate services
- Loose coupling

### 4. **Observer Pattern (WebSocket)**
- Clients subscribe to events
- Server broadcasts to subscribers
- Real-time updates

### 5. **Middleware Chain**
- Authentication → Authorization → Validation → Handler
- Separation of concerns
- Reusable middleware

## 🔐 Authentication Flow

```
1. User Registration
   ├─► Hash Password (bcrypt)
   ├─► Store in DB
   ├─► Generate JWT Access Token (7d)
   ├─► Generate Refresh Token (30d)
   └─► Return tokens + user info

2. User Login
   ├─► Verify email exists
   ├─► Compare password hash
   ├─► Generate new tokens
   └─► Return tokens + user info

3. Protected Route
   ├─► Extract Bearer token
   ├─► Verify JWT signature
   ├─► Check expiration
   ├─► Attach user to request
   └─► Proceed to handler

4. Token Refresh
   ├─► Verify refresh token
   ├─► Check DB for token validity
   ├─► Generate new access + refresh tokens
   ├─► Delete old refresh token
   └─► Return new tokens
```

## 🚀 Performance Optimizations

### 1. **Redis Caching**
```
Activity Feed Request
  ├─► Check Redis cache
  ├─► Cache Hit? Return cached data
  ├─► Cache Miss? Query database
  ├─► Store in Redis (5 min TTL)
  └─► Return data
```

### 2. **Database Indexing**
- Primary keys on all tables
- Foreign key indexes
- Username, email indexes
- Created_at indexes for sorting

### 3. **Pagination**
- Limit query results
- Cursor-based for large datasets
- Configurable page size

### 4. **Soft Deletes**
- No actual deletion (faster)
- Allows recovery
- Archive old data separately

## 📈 Scalability Considerations

### Horizontal Scaling
- **Stateless API**: No server-side sessions
- **Load Balancer**: Distribute requests
- **Redis**: Centralized cache
- **WebSocket**: Sticky sessions or Redis adapter

### Vertical Scaling
- **Database Connection Pooling**
- **Query Optimization**
- **Caching Strategy**
- **Async Operations**

### Future Enhancements
- Message Queue (RabbitMQ/Kafka) for async tasks
- CDN for static assets
- Database replication (Read replicas)
- Microservices architecture
- ElasticSearch for full-text search

## 🛡️ Security Layers

```
1. Network Layer
   └─► CORS, Helmet.js

2. Authentication Layer
   └─► JWT tokens, password hashing

3. Authorization Layer
   └─► Role-based access control

4. Input Validation Layer
   └─► Express-validator

5. Rate Limiting Layer
   └─► Prevent abuse

6. Database Layer
   └─► Prisma ORM (SQL injection prevention)
```

## 📊 Activity Feed Intelligence

### Grouping Algorithm
```javascript
1. Fetch recent activities (last 5 minutes)
2. Group by activity type + target
3. Example:
   - Activity: "user1 liked post123"
   - Activity: "user2 liked post123"
   - Activity: "user3 liked post123"
   
   Grouped: "user1, user2, and user3 liked post123"
            OR
            "user1 and 2 others liked post123"
```

## 🔄 Data Flow Examples

### Like a Post
```
1. User clicks like button
2. POST /api/v1/likes/:postId
3. LikeController.likePost()
4. LikeService.likePost()
   ├─► Check post exists
   ├─► Check not blocked
   ├─► Check not already liked
   ├─► Create like in DB
   ├─► Create activity entry
   ├─► Invalidate cache
   └─► Emit WebSocket event
5. Return success response
6. WebSocket broadcasts to post author
```

### Activity Feed with Caching
```
1. GET /api/v1/activities?page=1
2. ActivityController.getActivityFeed()
3. ActivityService.getActivityFeed()
   ├─► Check Redis: activity:feed:userId:1:20
   ├─► Cache Hit? Return from Redis
   └─► Cache Miss?
       ├─► Query database
       ├─► Filter blocked users
       ├─► Store in Redis (5 min)
       └─► Return results
4. Return paginated activities
```

---

**This architecture ensures:**
- ✅ Scalability
- ✅ Maintainability
- ✅ Testability
- ✅ Security
- ✅ Performance
- ✅ Real-time capabilities

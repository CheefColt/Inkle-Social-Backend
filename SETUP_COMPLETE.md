# ✅ Setup Complete - Inkle Social Backend

## 🎉 Congratulations! Your backend is ready!

### ✅ What's Been Set Up

1. **PostgreSQL Database** ✅
   - Running in Docker container: `inkle_postgres`
   - Port: `5432`
   - Database: `inkle_social`
   - Schema migrated with 8 tables

2. **Redis Cache** ✅
   - Running in Docker container: `inkle_redis`
   - Port: `6379`
   - Ready for activity feed caching

3. **Database Seeded** ✅
   - Owner account created
   - 2 Admin accounts created
   - 10 User accounts created
   - 34 Posts created
   - 71 Likes, 44 Follows, 2 Blocks created

4. **Development Server** ✅
   - Running on `http://localhost:3000`
   - API Base: `http://localhost:3000/api/v1`
   - WebSocket enabled
   - Hot-reload with nodemon

---

## 🚀 How to Use

### Start the Server

```powershell
# In terminal 1 - Start the server
npm run dev
```

The server will display:
```
╔═══════════════════════════════════════╗
║   Inkle Social API Server Running    ║
╠═══════════════════════════════════════╣
║  Environment: development             ║
║  Port:        3000                    ║
║  API Prefix:  /api/v1                 ║
║  WebSocket:   Enabled                 ║
╚═══════════════════════════════════════╝
```

### Test the API

**Option 1: Use the PowerShell Test Script**
```powershell
# In terminal 2 - Run quick tests
.\test-api.ps1
```

**Option 2: Use Postman (Recommended)**
1. Open Postman
2. Import collection: `postman/Inkle_Social.postman_collection.json`
3. The collection includes 50+ requests organized in folders
4. Start with the "Auth" folder → "Signup" or "Login"

**Option 3: Manual cURL Tests**
```powershell
# Health check
curl http://localhost:3000/api/v1/health

# Login
curl -X POST http://localhost:3000/api/v1/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"owner@inklesocial.com","password":"owner123"}'
```

---

## 🔐 Test Credentials

### Owner Account (Full Access)
- Email: `owner@inklesocial.com`
- Password: `owner123`
- Can: Everything + Create/Delete Admins

### Admin Accounts
- Email: `admin1@inklesocial.com` / `admin2@inklesocial.com`
- Password: `admin123`
- Can: Delete users, posts, likes (creates audit trail)

### Regular Users (user1-user10)
- Email: `user1@inklesocial.com` (replace 1 with 2-10)
- Password: `user1123` (replace 1 with 2-10)
- Can: Create posts, like, follow, block

---

## 📊 Available Endpoints

### Authentication (`/api/v1/auth`)
- `POST /signup` - Create new account
- `POST /login` - Login and get tokens
- `POST /refresh` - Refresh access token
- `POST /logout` - Logout (invalidate refresh token)

### Users (`/api/v1/users`)
- `GET /me` - Get current user profile
- `GET /me/stats` - Get user statistics
- `GET /search?q=username` - Search users
- `GET /:id` - Get user by ID
- `PUT /me` - Update profile

### Posts (`/api/v1/posts`)
- `POST /` - Create new post
- `GET /` - Get all posts (respects permissions)
- `GET /:id` - Get post by ID
- `PUT /:id` - Update post
- `DELETE /:id` - Delete post (soft delete)

### Likes (`/api/v1/likes`)
- `POST /:postId` - Like a post
- `DELETE /:postId` - Unlike a post
- `GET /post/:postId` - Get likes for a post

### Follows (`/api/v1/follows`)
- `POST /:userId` - Follow a user
- `DELETE /:userId` - Unfollow a user
- `GET /:userId/followers` - Get followers
- `GET /:userId/following` - Get following

### Blocks (`/api/v1/blocks`)
- `POST /:userId` - Block a user
- `DELETE /:userId` - Unblock a user
- `GET /` - Get your blocked users

### Activities (`/api/v1/activities`)
- `GET /` - Get activity feed (cached, paginated)
- Features intelligent grouping: "John and 3 others liked..."

### Admin (`/api/v1/admin`)
- `DELETE /users/:id` - Delete user
- `DELETE /posts/:id` - Delete post
- `DELETE /likes/:id` - Delete like
- `POST /admins` - Create admin (OWNER only)
- `DELETE /admins/:id` - Remove admin (OWNER only)
- `GET /audit-logs` - View audit trail

---

## 🔍 Docker Management

### Check Container Status
```powershell
docker ps
```

### View Logs
```powershell
docker logs inkle_postgres
docker logs inkle_redis
```

### Stop Containers
```powershell
docker-compose down
```

### Restart Containers
```powershell
docker-compose up -d postgres redis
```

### Access PostgreSQL CLI
```powershell
docker exec -it inkle_postgres psql -U postgres -d inkle_social
```

### Access Redis CLI
```powershell
docker exec -it inkle_redis redis-cli
```

---

## 🧪 Testing Workflow

### 1. **Authentication Flow**
   - Signup → Login → Get access token
   - Use token in Authorization header: `Bearer <token>`

### 2. **Create Content**
   - Create posts with different visibility levels
   - Like posts
   - Follow users

### 3. **Test Permissions**
   - Block a user → Verify mutual invisibility
   - Set post to FOLLOWERS_ONLY → Verify access control
   - Try admin operations with regular user (should fail)

### 4. **Real-Time Updates**
   - Connect to WebSocket: `ws://localhost:3000`
   - Authenticate with JWT
   - Perform actions (like, follow) → Receive real-time events

### 5. **Admin Features**
   - Login as admin
   - Delete a user's post
   - Check audit logs

---

## 📈 Performance Features

- **Redis Caching**: Activity feeds cached for 5 minutes
- **Pagination**: All list endpoints support cursor-based pagination
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Soft Deletes**: Nothing is permanently deleted (can be restored)
- **Database Indexing**: Optimized queries on all foreign keys

---

## 🐛 Troubleshooting

### Server won't start
```powershell
# Clear ts-node cache
Remove-Item -Path ".\.ts-node" -Recurse -Force
npm run dev
```

### Database connection failed
```powershell
# Check if containers are running
docker ps

# Restart containers if needed
docker-compose down
docker-compose up -d postgres redis
```

### Reset database
```powershell
npx prisma migrate reset
npm run prisma:seed
```

---

## 📚 Documentation Files

- `README.md` - Complete feature overview
- `SETUP.md` - Detailed setup instructions
- `QUICKSTART.md` - Fast start guide
- `ARCHITECTURE.md` - System design & diagrams
- `ASSIGNMENT_SUMMARY.md` - Assignment requirements mapping
- `postman/` - Postman collection with 50+ documented requests

---

## 🎯 Next Steps

1. **Import Postman Collection** - For comprehensive API testing
2. **Test All Features** - Go through authentication, posts, likes, follows, blocks
3. **Test Admin Features** - Login as admin and test management operations
4. **Test WebSocket** - Connect and receive real-time updates
5. **Review Code** - Check out the clean architecture in `/src`
6. **Build Something Cool** - This backend is production-ready!

---

## 🌟 Unique Features That Make This Stand Out

1. ✅ **Real-time WebSocket updates** for all activities
2. ✅ **Intelligent activity grouping** ("John and 3 others liked your post")
3. ✅ **Ghost mode blocking** (mutual invisibility)
4. ✅ **Clean layered architecture** (Controller → Service → Repository → Model)
5. ✅ **Redis caching** for performance
6. ✅ **Soft deletes with audit trail**
7. ✅ **Role-based permissions** (USER/ADMIN/OWNER)
8. ✅ **Post visibility control** (PUBLIC/FOLLOWERS_ONLY/PRIVATE)
9. ✅ **Comprehensive security** (JWT, rate limiting, validation)
10. ✅ **Production-ready** (Docker, TypeScript, proper error handling)

---

**Your backend is ready to impress! 🚀**

For questions, check the documentation files or review the code comments.

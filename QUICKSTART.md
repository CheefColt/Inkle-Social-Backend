# 🚀 Quick Start Guide - Inkle Social

## Prerequisites

1. ✅ Node.js 18+ installed
2. ✅ PostgreSQL 14+ installed and running
3. ✅ Redis installed (optional but recommended)

## 5-Minute Setup

### Step 1: Check Prerequisites

```powershell
# Verify Node.js
node --version  # Should be v18.0.0 or higher

# Check if PostgreSQL is running
psql --version
```

### Step 2: Install Dependencies

```powershell
cd c:\Users\gajul\Desktop\InkleSocial
npm install
```

### Step 3: Setup Environment

The `.env` file is already created. If your PostgreSQL password is different from `password`, update it:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/inkle_social?schema=public"
```

### Step 4: Start PostgreSQL

**Option A: Using Docker**
```powershell
# Start Docker Desktop, then run:
docker-compose up -d postgres redis
```

**Option B: Local PostgreSQL**
- Ensure PostgreSQL service is running
- Default credentials: username=`postgres`, password=`password`
- If you need to create database manually:
  ```sql
  CREATE DATABASE inkle_social;
  ```

### Step 5: Setup Database

```powershell
# Generate Prisma Client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init

# Seed with demo data (10 users, 20+ posts, likes, follows)
npx prisma db seed
```

### Step 6: Start the Server

```powershell
npm run dev
```

You should see:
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

### Step 7: Test the API

**Using Browser:**
Visit: http://localhost:3000/api/v1/health

**Using Postman:**
1. Open Postman
2. Import `postman/Inkle_Social.postman_collection.json`
3. Run the collection

**Using cURL:**
```powershell
# Health check
curl http://localhost:3000/api/v1/health

# Login with demo user
curl -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" -d '{\"email\":\"user1@inklesocial.com\",\"password\":\"user1123\"}'
```

## 🎯 Demo Credentials

After running `npx prisma db seed`:

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| Owner | owner@inklesocial.com | owner123 | Full system access |
| Admin | admin1@inklesocial.com | admin123 | Can delete users/posts |
| User | user1@inklesocial.com | user1123 | Regular user |
| User | user2@inklesocial.com | user2123 | Regular user |
| ... | user3-10@inklesocial.com | user[N]123 | More test users |

## 📋 Testing Flow

### 1. Authentication
```bash
POST /api/v1/auth/login
{
  "email": "user1@inklesocial.com",
  "password": "user1123"
}
# Save the accessToken from response
```

### 2. Create a Post
```bash
POST /api/v1/posts
Authorization: Bearer YOUR_ACCESS_TOKEN
{
  "content": "Hello Inkle Social! #FirstPost",
  "visibility": "PUBLIC"
}
```

### 3. Like a Post
```bash
POST /api/v1/likes/{postId}
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 4. Follow a User
```bash
POST /api/v1/follows/{userId}
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 5. Get Activity Feed
```bash
GET /api/v1/activities?page=1&limit=20
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 6. Get Grouped Activities (Unique Feature!)
```bash
GET /api/v1/activities/grouped?page=1&limit=20
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## 🔥 Unique Features to Test

### 1. Intelligent Activity Grouping
```bash
GET /api/v1/activities/grouped
# Shows: "John and 5 others liked your post" instead of 6 separate activities
```

### 2. Real-Time WebSocket
```javascript
// In a browser console or Node.js
const socket = io('http://localhost:3000', {
  auth: { token: 'YOUR_ACCESS_TOKEN' }
});

socket.emit('activity:subscribe');
socket.on('activity:new', console.log);
```

### 3. Block System (Ghost Mode)
```bash
# Block a user
POST /api/v1/blocks/{userId}

# Now that user's posts won't appear in your feed
# And they can't see your posts
```

### 4. Admin Actions with Audit Trail
```bash
# Login as admin
POST /api/v1/auth/login
{ "email": "admin1@inklesocial.com", "password": "admin123" }

# Delete a post with reason
DELETE /api/v1/admin/posts/{postId}
{ "reason": "Inappropriate content" }

# View audit trail
GET /api/v1/admin/actions
```

### 5. Post Visibility Control
```bash
POST /api/v1/posts
{
  "content": "Private thoughts",
  "visibility": "PRIVATE"  # or "FOLLOWERS_ONLY"
}
```

## 🐛 Troubleshooting

### "Cannot connect to database"
- Ensure PostgreSQL is running
- Check password in `.env` file
- Try: `psql -U postgres -h localhost` to test connection

### "Redis connection error"
- Redis is optional for basic functionality
- To disable: Comment out Redis initialization in `src/server.ts`
- Or install Redis/Memurai

### "Port 3000 already in use"
- Change PORT in `.env` file
- Or kill the process: `netstat -ano | findstr :3000`

### "Prisma Client not generated"
```powershell
npx prisma generate
```

### "Module not found"
```powershell
npm install
```

## 📚 Next Steps

1. ✅ Explore the [Main README](README.md) for complete API docs
2. ✅ Check [ASSIGNMENT_SUMMARY](ASSIGNMENT_SUMMARY.md) for features list
3. ✅ Review [SETUP.md](SETUP.md) for detailed setup guide
4. ✅ Test with Postman collection in `postman/` folder
5. ✅ Explore the code structure in `src/` folder

## 🎉 You're All Set!

Your Inkle Social API is now running with:
- ✅ 40+ REST API endpoints
- ✅ WebSocket real-time updates
- ✅ Intelligent activity grouping
- ✅ Redis caching
- ✅ Complete authentication system
- ✅ Admin & Owner roles
- ✅ Block system
- ✅ Audit trails

**Start building your frontend or test with Postman!**

---

**Need help? Check the logs in `logs/` directory**

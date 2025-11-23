# 🚀 Inkle Social - Setup Guide

## Prerequisites Checklist

Before starting, ensure you have:

- ✅ Node.js v18+ installed
- ✅ PostgreSQL 14+ installed and running
- ✅ Redis 7+ installed and running (optional but recommended)
- ✅ Git installed

## Step-by-Step Setup

### 1. Start Database Services

#### Option A: Using Docker (Easiest)

```powershell
# Make sure Docker Desktop is running, then:
docker-compose up -d postgres redis
```

#### Option B: Local Installation

**PostgreSQL:**
1. Download from https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember your postgres password
4. Ensure PostgreSQL service is running

**Redis (Optional):**
1. Download from https://redis.io/download/ or use WSL
2. Or use Memurai (Redis for Windows): https://www.memurai.com/

### 2. Configure Environment

```powershell
# The .env file is already created. Update DATABASE_URL if needed:
# DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/inkle_social?schema=public"
```

### 3. Install Dependencies

```powershell
cd c:\Users\gajul\Desktop\InkleSocial
npm install
```

### 4. Setup Database

```powershell
# Generate Prisma Client
npx prisma generate

# Create database and run migrations
npx prisma migrate dev --name init

# Seed with demo data
npx prisma db seed
```

### 5. Start the Server

```powershell
# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start
```

### 6. Verify Setup

Open your browser and visit:
- API: http://localhost:3000
- Health Check: http://localhost:3000/api/v1/health

## 🐛 Troubleshooting

### PostgreSQL Connection Issues

**Error: "Authentication failed"**
- Update the password in `.env` file
- Ensure PostgreSQL is running (Windows Services)
- Test connection: `psql -U postgres -h localhost`

**Error: "Database does not exist"**
- Create database manually:
  ```sql
  CREATE DATABASE inkle_social;
  ```

### Redis Connection Issues

If Redis is not available, the app will log warnings but continue to work (without caching).

To disable Redis warnings, comment out Redis-related code in:
- `src/config/redis.ts`
- `src/services/activity.service.ts`

### Port Already in Use

If port 3000 is busy:
1. Update PORT in `.env` file
2. Or kill the process: `netstat -ano | findstr :3000`

## 📊 Test Data

After seeding, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Owner | owner@inklesocial.com | owner123 |
| Admin | admin1@inklesocial.com | admin123 |
| User | user1@inklesocial.com | user1123 |

## 🧪 Testing the API

### Using Postman

1. Import the Postman collection from `postman/Inkle_Social.postman_collection.json`
2. Import the environment from `postman/Inkle_Social.postman_environment.json`
3. Run the collection to test all endpoints

### Manual Testing

```powershell
# Register a new user
curl -X POST http://localhost:3000/api/v1/auth/register -H "Content-Type: application/json" -d '{\"email\":\"test@test.com\",\"username\":\"testuser\",\"password\":\"test1234\"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login -H "Content-Type: application/json" -d '{\"email\":\"test@test.com\",\"password\":\"test1234\"}'
```

## 🔥 Quick Start (If Everything is Installed)

```powershell
# One-liner setup
npm install ; npx prisma generate ; npx prisma migrate dev --name init ; npx prisma db seed ; npm run dev
```

## 📚 Next Steps

1. Read the [API Documentation](README.md#api-documentation)
2. Test endpoints with Postman
3. Explore WebSocket features
4. Review the code architecture

## 🆘 Need Help?

- Check the main [README.md](README.md) for detailed API documentation
- Review logs in the `logs/` directory
- Ensure all services are running: PostgreSQL, Redis (optional), Node.js

---

**Happy Coding! 🚀**

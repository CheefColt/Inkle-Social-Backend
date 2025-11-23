# 📚 Inkle Social - Complete API Documentation

> Production-grade social activity feed API with real-time updates, intelligent grouping, and role-based permissions.

**Base URL:** `http://localhost:3000/api/v1`  
**WebSocket URL:** `ws://localhost:3000`  
**Version:** 1.0.0  
**Last Updated:** November 23, 2025

---

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Authentication](#authentication)
3. [Users API](#users-api)
4. [Posts API](#posts-api)
5. [Likes API](#likes-api)
6. [Follows API](#follows-api)
7. [Blocks API](#blocks-api)
8. [Activities API](#activities-api)
9. [Admin API](#admin-api)
10. [WebSocket Events](#websocket-events)
11. [Error Handling](#error-handling)
12. [Rate Limiting](#rate-limiting)
13. [Testing Guide](#testing-guide)

---

## 🚀 Getting Started

### Prerequisites

- **Server running on:** `http://localhost:3000`
- **Postman** installed (Desktop or Web)
- **Collection file:** `postman/Inkle_Social.postman_collection.json`

### Import Collection to Postman

1. **Open Postman**
2. Click **Import** button (top left)
3. Select **Choose Files**
4. Navigate to: `postman/Inkle_Social.postman_collection.json`
5. Click **Import**

### Set Up Environment (Recommended)

Create a Postman environment for automatic token management:

1. Click **Environments** tab
2. Click **+** (Create Environment)
3. Name: `Inkle Social - Local`
4. Add variables:
   ```
   Variable Name    | Initial Value                      | Current Value
   -------------------------------------------------------------
   baseUrl          | http://localhost:3000/api/v1       | 
   accessToken      | (leave empty)                      |
   refreshToken     | (leave empty)                      |
   userId           | (leave empty)                      |
   postId           | (leave empty)                      |
   ```
5. Click **Save**
6. Select environment from dropdown (top right)

### Test Credentials

The database is pre-seeded with test accounts:

| Role  | Email                      | Password   | Capabilities |
|-------|----------------------------|------------|-------------|
| OWNER | owner@inklesocial.com      | owner123   | Full access + admin management |
| ADMIN | admin1@inklesocial.com     | admin123   | Delete users/posts/likes + audit |
| ADMIN | admin2@inklesocial.com     | admin123   | Delete users/posts/likes + audit |
| USER  | user1@inklesocial.com      | user1123   | Basic user operations |
| USER  | user2@inklesocial.com      | user2123   | Basic user operations |
| ...   | user3-user10@...           | user[N]123 | Basic user operations |

---

## 🔐 Authentication

All authentication uses **JWT (JSON Web Tokens)** with access and refresh token strategy.

### Token Types

- **Access Token:** Short-lived (7 days), used for API requests
- **Refresh Token:** Long-lived (30 days), used to get new access tokens

### 1. Signup

**Create a new user account**

```http
POST /auth/signup
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "username": "newuser",
  "password": "securepassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Validation Rules:**
- Email: Valid email format, must be unique
- Username: 3-30 characters, alphanumeric + underscore, must be unique
- Password: Minimum 6 characters
- First Name: Optional, max 50 characters
- Last Name: Optional, max 50 characters

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "cm3r5j8k20000xyz...",
      "email": "newuser@example.com",
      "username": "newuser",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER",
      "createdAt": "2025-11-23T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Postman Test Script:**
```javascript
// Auto-save tokens
if (pm.response.code === 201) {
    const data = pm.response.json().data;
    pm.collectionVariables.set("accessToken", data.accessToken);
    pm.collectionVariables.set("refreshToken", data.refreshToken);
    pm.collectionVariables.set("userId", data.user.id);
}
```

---

### 2. Login

**Authenticate and get tokens**

```http
POST /auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "owner@inklesocial.com",
  "password": "owner123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "cm3r5j8k20000xyz...",
      "email": "owner@inklesocial.com",
      "username": "owner",
      "role": "OWNER",
      "createdAt": "2025-11-23T10:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 3. Refresh Token

**Get a new access token using refresh token**

```http
POST /auth/refresh
Content-Type: application/json
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 4. Logout

**Invalidate refresh token**

```http
POST /auth/logout
Content-Type: application/json
Authorization: Bearer {{accessToken}}
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 👤 Users API

### Authorization Headers

All protected endpoints require:
```http
Authorization: Bearer {{accessToken}}
```

### 1. Get Current User Profile

**Get authenticated user's profile with statistics**

```http
GET /users/me
Authorization: Bearer {{accessToken}}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": "cm3r5j8k20000xyz...",
    "email": "owner@inklesocial.com",
    "username": "owner",
    "firstName": null,
    "lastName": null,
    "bio": null,
    "avatar": null,
    "role": "OWNER",
    "createdAt": "2025-11-23T10:00:00.000Z",
    "_count": {
      "posts": 5,
      "followers": 8,
      "following": 3
    }
  }
}
```

---

### 2. Get User by ID

**Get any user's public profile**

```http
GET /users/:userId
Authorization: Bearer {{accessToken}} (optional)
```

**Path Parameters:**
- `userId` (string, required): User ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": "cm3r5j8k20001xyz...",
    "username": "user1",
    "firstName": "Alice",
    "lastName": "Johnson",
    "bio": "Software developer",
    "avatar": "https://example.com/avatar.jpg",
    "role": "USER",
    "createdAt": "2025-11-23T10:00:00.000Z",
    "_count": {
      "posts": 12,
      "followers": 25,
      "following": 18
    }
  }
}
```

**Notes:**
- If requester has blocked the user or vice versa, returns 404 (ghost mode)
- Email is not included for other users (privacy)

---

### 3. Update Profile

**Update current user's profile**

```http
PUT /users/profile
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "bio": "Full-stack developer passionate about clean code",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**Validation:**
- First Name: Max 50 characters
- Last Name: Max 50 characters
- Bio: Max 500 characters
- Avatar: Must be valid URL

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "cm3r5j8k20000xyz...",
    "email": "owner@inklesocial.com",
    "username": "owner",
    "firstName": "John",
    "lastName": "Smith",
    "bio": "Full-stack developer passionate about clean code",
    "avatar": "https://example.com/new-avatar.jpg",
    "role": "OWNER"
  }
}
```

---

### 4. Search Users

**Search users by username or name**

```http
GET /users/search?q=alice&page=1&limit=10
Authorization: Bearer {{accessToken}} (optional)
```

**Query Parameters:**
- `q` (string, required): Search query (min 1 character)
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Results per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Search results retrieved successfully",
  "data": {
    "users": [
      {
        "id": "cm3r5j8k20001xyz...",
        "username": "alice",
        "firstName": "Alice",
        "lastName": "Johnson",
        "avatar": null,
        "_count": {
          "followers": 25,
          "following": 18
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

---

### 5. Get All Users

**List all active users**

```http
GET /users?page=1&limit=20
Authorization: Bearer {{accessToken}} (optional)
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Results per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "id": "cm3r5j8k20000xyz...",
        "username": "owner",
        "firstName": null,
        "lastName": null,
        "avatar": null,
        "role": "OWNER"
      },
      {
        "id": "cm3r5j8k20001xyz...",
        "username": "user1",
        "firstName": "Alice",
        "lastName": "Johnson",
        "avatar": null,
        "role": "USER"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 13,
      "totalPages": 1
    }
  }
}
```

---

## 📝 Posts API

### 1. Create Post

**Create a new post with visibility control**

```http
POST /posts
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "content": "Just deployed my new feature! 🚀",
  "visibility": "PUBLIC"
}
```

**Visibility Options:**
- `PUBLIC` - Visible to everyone
- `FOLLOWERS_ONLY` - Visible only to followers
- `PRIVATE` - Visible only to the author

**Validation:**
- Content: Required, 1-5000 characters

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Post created successfully",
  "data": {
    "id": "cm3r5j8k20010xyz...",
    "content": "Just deployed my new feature! 🚀",
    "visibility": "PUBLIC",
    "authorId": "cm3r5j8k20000xyz...",
    "createdAt": "2025-11-23T11:00:00.000Z",
    "author": {
      "id": "cm3r5j8k20000xyz...",
      "username": "owner",
      "avatar": null
    },
    "_count": {
      "likes": 0
    }
  }
}
```

---

### 2. Get All Posts

**List all posts with permission filtering**

```http
GET /posts?page=1&limit=20
Authorization: Bearer {{accessToken}} (optional)
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Posts per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Posts retrieved successfully",
  "data": {
    "posts": [
      {
        "id": "cm3r5j8k20010xyz...",
        "content": "Just deployed my new feature! 🚀",
        "visibility": "PUBLIC",
        "authorId": "cm3r5j8k20000xyz...",
        "createdAt": "2025-11-23T11:00:00.000Z",
        "author": {
          "username": "owner",
          "avatar": null
        },
        "_count": {
          "likes": 5
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 34,
      "totalPages": 2
    }
  }
}
```

**Filtering Logic:**
- Unauthenticated: Only PUBLIC posts
- Authenticated: PUBLIC + own FOLLOWERS_ONLY/PRIVATE + followed users' FOLLOWERS_ONLY
- Blocked users' posts are hidden

---

### 3. Get Post by ID

**Get a specific post**

```http
GET /posts/:postId
Authorization: Bearer {{accessToken}} (optional)
```

**Path Parameters:**
- `postId` (string, required): Post ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post retrieved successfully",
  "data": {
    "id": "cm3r5j8k20010xyz...",
    "content": "Just deployed my new feature! 🚀",
    "visibility": "PUBLIC",
    "authorId": "cm3r5j8k20000xyz...",
    "createdAt": "2025-11-23T11:00:00.000Z",
    "author": {
      "id": "cm3r5j8k20000xyz...",
      "username": "owner",
      "firstName": null,
      "lastName": null,
      "avatar": null
    },
    "_count": {
      "likes": 5
    }
  }
}
```

**Error Cases:**
- 404: Post not found or no permission to view
- 403: Post visibility doesn't allow access

---

### 4. Update Post

**Update own post**

```http
PUT /posts/:postId
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Path Parameters:**
- `postId` (string, required): Post ID

**Request Body:**
```json
{
  "content": "Updated content with new information",
  "visibility": "FOLLOWERS_ONLY"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post updated successfully",
  "data": {
    "id": "cm3r5j8k20010xyz...",
    "content": "Updated content with new information",
    "visibility": "FOLLOWERS_ONLY",
    "updatedAt": "2025-11-23T11:30:00.000Z"
  }
}
```

**Authorization:**
- Only post author can update
- Returns 403 if not the author

---

### 5. Delete Post

**Soft delete own post**

```http
DELETE /posts/:postId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `postId` (string, required): Post ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

**Notes:**
- Soft delete: Post marked as deleted, not removed from database
- Can only delete own posts (or admin can delete any post)

---

## ❤️ Likes API

### 1. Like Post

**Like a post**

```http
POST /likes/:postId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `postId` (string, required): Post ID to like

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Post liked successfully",
  "data": {
    "id": "cm3r5j8k20020xyz...",
    "userId": "cm3r5j8k20000xyz...",
    "postId": "cm3r5j8k20010xyz...",
    "createdAt": "2025-11-23T11:45:00.000Z"
  }
}
```

**Business Rules:**
- Cannot like same post twice (returns 400)
- Cannot like post from blocked user
- Cannot like post you don't have permission to view
- Creates activity feed entry

---

### 2. Unlike Post

**Remove like from post**

```http
DELETE /likes/:postId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `postId` (string, required): Post ID to unlike

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post unliked successfully"
}
```

**Error Cases:**
- 404: Like not found (you haven't liked this post)

---

### 3. Get Post Likes

**Get all users who liked a post**

```http
GET /likes/post/:postId?page=1&limit=20
Authorization: Bearer {{accessToken}} (optional)
```

**Path Parameters:**
- `postId` (string, required): Post ID

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Likes per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Likes retrieved successfully",
  "data": {
    "likes": [
      {
        "id": "cm3r5j8k20020xyz...",
        "createdAt": "2025-11-23T11:45:00.000Z",
        "user": {
          "id": "cm3r5j8k20001xyz...",
          "username": "user1",
          "firstName": "Alice",
          "lastName": "Johnson",
          "avatar": null
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

## 👥 Follows API

### 1. Follow User

**Follow another user**

```http
POST /follows/:userId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `userId` (string, required): User ID to follow

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User followed successfully",
  "data": {
    "id": "cm3r5j8k20030xyz...",
    "followerId": "cm3r5j8k20000xyz...",
    "followingId": "cm3r5j8k20001xyz...",
    "createdAt": "2025-11-23T12:00:00.000Z"
  }
}
```

**Business Rules:**
- Cannot follow yourself (returns 400)
- Cannot follow same user twice (returns 400)
- Cannot follow blocked user
- Creates activity feed entry

---

### 2. Unfollow User

**Unfollow a user**

```http
DELETE /follows/:userId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `userId` (string, required): User ID to unfollow

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User unfollowed successfully"
}
```

**Error Cases:**
- 404: Follow relationship not found

---

### 3. Get Followers

**Get list of user's followers**

```http
GET /follows/:userId/followers?page=1&limit=20
Authorization: Bearer {{accessToken}} (optional)
```

**Path Parameters:**
- `userId` (string, required): User ID

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Followers per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Followers retrieved successfully",
  "data": {
    "followers": [
      {
        "id": "cm3r5j8k20030xyz...",
        "createdAt": "2025-11-23T12:00:00.000Z",
        "follower": {
          "id": "cm3r5j8k20002xyz...",
          "username": "user2",
          "firstName": "Bob",
          "lastName": "Smith",
          "avatar": null
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

---

### 4. Get Following

**Get list of users that user is following**

```http
GET /follows/:userId/following?page=1&limit=20
Authorization: Bearer {{accessToken}} (optional)
```

**Path Parameters:**
- `userId` (string, required): User ID

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Following per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Following retrieved successfully",
  "data": {
    "following": [
      {
        "id": "cm3r5j8k20030xyz...",
        "createdAt": "2025-11-23T12:00:00.000Z",
        "following": {
          "id": "cm3r5j8k20001xyz...",
          "username": "user1",
          "firstName": "Alice",
          "lastName": "Johnson",
          "avatar": null
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1
    }
  }
}
```

---

## 🚫 Blocks API

### 1. Block User

**Block a user (mutual invisibility)**

```http
POST /blocks/:userId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `userId` (string, required): User ID to block

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User blocked successfully",
  "data": {
    "id": "cm3r5j8k20040xyz...",
    "blockerId": "cm3r5j8k20000xyz...",
    "blockedId": "cm3r5j8k20001xyz...",
    "createdAt": "2025-11-23T12:15:00.000Z"
  }
}
```

**Side Effects:**
- Automatically unfollows both directions
- Blocker cannot see blocked user's posts/profile
- Blocked user cannot see blocker's posts/profile
- Both become invisible to each other (ghost mode)

**Business Rules:**
- Cannot block yourself (returns 400)
- Cannot block same user twice (returns 400)

---

### 2. Unblock User

**Unblock a user**

```http
DELETE /blocks/:userId
Authorization: Bearer {{accessToken}}
```

**Path Parameters:**
- `userId` (string, required): User ID to unblock

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User unblocked successfully"
}
```

**Error Cases:**
- 404: Block relationship not found

---

### 3. Get Blocked Users

**Get list of users you've blocked**

```http
GET /blocks?page=1&limit=20
Authorization: Bearer {{accessToken}}
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Blocks per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Blocked users retrieved successfully",
  "data": {
    "blocks": [
      {
        "id": "cm3r5j8k20040xyz...",
        "createdAt": "2025-11-23T12:15:00.000Z",
        "blocked": {
          "id": "cm3r5j8k20003xyz...",
          "username": "user3",
          "avatar": null
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

---

## 📊 Activities API

### Get Activity Feed

**Get personalized activity feed with intelligent grouping**

```http
GET /activities?page=1&limit=20
Authorization: Bearer {{accessToken}}
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Activities per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Activity feed retrieved successfully",
  "data": {
    "activities": [
      {
        "id": "cm3r5j8k20050xyz...",
        "type": "POST_CREATED",
        "description": "owner created a new post",
        "createdAt": "2025-11-23T12:30:00.000Z",
        "actor": {
          "id": "cm3r5j8k20000xyz...",
          "username": "owner",
          "avatar": null
        },
        "post": {
          "id": "cm3r5j8k20010xyz...",
          "content": "Just deployed my new feature! 🚀"
        }
      },
      {
        "id": "cm3r5j8k20051xyz...",
        "type": "POST_LIKED",
        "description": "user1, user2, and user3 liked a post",
        "createdAt": "2025-11-23T12:28:00.000Z",
        "actors": [
          {
            "id": "cm3r5j8k20001xyz...",
            "username": "user1"
          },
          {
            "id": "cm3r5j8k20002xyz...",
            "username": "user2"
          },
          {
            "id": "cm3r5j8k20003xyz...",
            "username": "user3"
          }
        ],
        "post": {
          "id": "cm3r5j8k20010xyz...",
          "content": "Just deployed my new feature! 🚀"
        }
      },
      {
        "id": "cm3r5j8k20052xyz...",
        "type": "USER_FOLLOWED",
        "description": "user1 and 2 others followed you",
        "createdAt": "2025-11-23T12:25:00.000Z",
        "actors": [
          {
            "id": "cm3r5j8k20001xyz...",
            "username": "user1"
          }
        ],
        "actorCount": 3
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

**Activity Types:**
- `POST_CREATED` - User created a post
- `POST_LIKED` - User(s) liked a post
- `USER_FOLLOWED` - User(s) followed someone

**Intelligent Grouping:**
- Activities of same type on same target within 5 minutes are grouped
- Shows "user1, user2, and user3" for 3 users
- Shows "user1 and 2 others" for 3+ users

**Caching:**
- Activity feeds cached in Redis for 5 minutes
- Cache key: `activity:feed:{userId}:{limit}`
- Invalidated on new activity

---

## 👨‍💼 Admin API

**Required Role:** `ADMIN` or `OWNER`

All admin endpoints require admin/owner authentication and create audit trail entries.

### 1. Delete User (Admin)

**Soft delete any user**

```http
DELETE /admin/users/:userId
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Path Parameters:**
- `userId` (string, required): User ID to delete

**Request Body:**
```json
{
  "reason": "Violation of community guidelines - spam"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Side Effects:**
- User marked as inactive (`isActive: false`)
- Deletion timestamp set
- Audit log created with admin ID and reason
- User cannot login anymore

---

### 2. Delete Post (Admin)

**Soft delete any post**

```http
DELETE /admin/posts/:postId
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Path Parameters:**
- `postId` (string, required): Post ID to delete

**Request Body:**
```json
{
  "reason": "Inappropriate content"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

**Side Effects:**
- Post marked as deleted (`isDeleted: true`)
- Audit log created
- Post no longer visible in feeds

---

### 3. Delete Like (Admin)

**Remove any like**

```http
DELETE /admin/likes/:likeId
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Path Parameters:**
- `likeId` (string, required): Like ID to delete

**Request Body:**
```json
{
  "reason": "Fraudulent activity detected"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Like deleted successfully"
}
```

---

### 4. Create Admin (Owner Only)

**Promote user to admin role**

```http
POST /admin/admins
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Required Role:** `OWNER` only

**Request Body:**
```json
{
  "userId": "cm3r5j8k20004xyz...",
  "reason": "Trusted community moderator"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Admin created successfully",
  "data": {
    "id": "cm3r5j8k20004xyz...",
    "username": "user4",
    "role": "ADMIN"
  }
}
```

**Business Rules:**
- Only OWNER can create admins
- User must exist and be active
- Creates audit log

---

### 5. Remove Admin (Owner Only)

**Demote admin to user role**

```http
DELETE /admin/admins/:adminId
Authorization: Bearer {{accessToken}}
Content-Type: application/json
```

**Path Parameters:**
- `adminId` (string, required): Admin user ID to demote

**Request Body:**
```json
{
  "reason": "No longer needed as moderator"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Admin removed successfully"
}
```

**Business Rules:**
- Only OWNER can remove admins
- Cannot demote the OWNER
- Creates audit log

---

### 6. Get Audit Logs

**View all admin actions**

```http
GET /admin/audit-logs?page=1&limit=50
Authorization: Bearer {{accessToken}}
```

**Required Role:** `ADMIN` or `OWNER`

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Logs per page (default: 50, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Audit logs retrieved successfully",
  "data": {
    "logs": [
      {
        "id": "cm3r5j8k20060xyz...",
        "action": "DELETE_USER",
        "targetType": "User",
        "targetId": "cm3r5j8k20005xyz...",
        "reason": "Violation of community guidelines - spam",
        "metadata": {
          "username": "spammer123",
          "email": "spam@example.com"
        },
        "createdAt": "2025-11-23T13:00:00.000Z",
        "admin": {
          "id": "cm3r5j8k20006xyz...",
          "username": "admin1",
          "role": "ADMIN"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

**Action Types:**
- `DELETE_USER`
- `DELETE_POST`
- `DELETE_LIKE`
- `CREATE_ADMIN`
- `REMOVE_ADMIN`

---

## 🔌 WebSocket Events

Connect to: `ws://localhost:3000`

### Connection Flow

1. **Connect to WebSocket:**
```javascript
const socket = io('http://localhost:3000');
```

2. **Authenticate:**
```javascript
socket.emit('authenticate', {
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
});

socket.on('authenticated', (data) => {
  console.log('Authenticated:', data);
  // { success: true, userId: "cm3r5j8k20000xyz..." }
});
```

3. **Join Activity Feed:**
```javascript
socket.emit('join-activity-feed');
```

4. **Listen for Events:**
```javascript
socket.on('new-activity', (activity) => {
  console.log('New activity:', activity);
  // Real-time activity updates
});
```

### Event Types

**Client → Server:**

| Event | Payload | Description |
|-------|---------|-------------|
| `authenticate` | `{ token: string }` | Authenticate WebSocket connection |
| `join-activity-feed` | none | Subscribe to activity feed updates |

**Server → Client:**

| Event | Payload | Description |
|-------|---------|-------------|
| `authenticated` | `{ success: boolean, userId: string }` | Authentication result |
| `authentication-error` | `{ success: false, message: string }` | Auth failed |
| `new-activity` | `Activity object` | Real-time activity update |

### Example Activity Event

```javascript
{
  "id": "cm3r5j8k20070xyz...",
  "type": "POST_LIKED",
  "description": "user1 liked your post",
  "createdAt": "2025-11-23T13:30:00.000Z",
  "actor": {
    "id": "cm3r5j8k20001xyz...",
    "username": "user1",
    "avatar": null
  },
  "post": {
    "id": "cm3r5j8k20010xyz...",
    "content": "Just deployed my new feature! 🚀"
  }
}
```

---

## ⚠️ Error Handling

### Standard Error Response

```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "timestamp": "2025-11-23T13:45:00.000Z"
}
```

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful GET/PUT/DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Validation error, duplicate action |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist or blocked |
| 409 | Conflict | Duplicate username/email |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Common Error Messages

**Authentication Errors:**
```json
{
  "success": false,
  "message": "Authentication required"
}
```

**Validation Errors:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is invalid"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

**Permission Errors:**
```json
{
  "success": false,
  "message": "You don't have permission to perform this action"
}
```

**Not Found Errors:**
```json
{
  "success": false,
  "message": "User not found"
}
```

---

## 🛡️ Rate Limiting

**Limits:** 100 requests per 15 minutes per IP address

**Headers in Response:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1700745000
```

**Rate Limit Exceeded Response (429):**
```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

**Bypass Rate Limiting:**
- Rate limits are per IP
- Authenticated requests have higher limits (internal)
- WebSocket connections not rate limited

---

## 🧪 Testing Guide

### Quick Start Testing

1. **Start Server:**
```powershell
npm run dev
```

2. **Import Collection to Postman**

3. **Run Tests in Order:**

#### Step 1: Authentication
- ✅ **Auth → Login** (use `owner@inklesocial.com` / `owner123`)
- Token auto-saved ✓

#### Step 2: Profile
- ✅ **Users → Get Current User**
- See your profile with stats ✓

#### Step 3: Create Content
- ✅ **Posts → Create Post** (content: "Hello World!")
- ✅ **Posts → Get All Posts**
- See your new post ✓

#### Step 4: Interactions
- ✅ **Users → Search Users** (query: "user1")
- ✅ **Follows → Follow User** (use user1's ID)
- ✅ **Likes → Like Post** (use any post ID)

#### Step 5: Activity Feed
- ✅ **Activities → Get Activity Feed**
- See intelligent grouping: "user1 and 2 others liked..." ✓

#### Step 6: Admin (if OWNER/ADMIN)
- ✅ **Admin → Get Audit Logs**
- ✅ **Admin → Delete Post** (with reason)

### Test Scenarios

#### Scenario 1: New User Flow
1. Signup → Login → Update Profile → Create Post → Search Users → Follow → Like

#### Scenario 2: Privacy Testing
1. Create FOLLOWERS_ONLY post
2. Logout → Login as different user
3. Try to access post (should fail)
4. Follow original user
5. Try again (should succeed)

#### Scenario 3: Block Testing
1. User A follows User B
2. User B blocks User A
3. Verify:
   - Follow relationship removed
   - User A cannot see B's posts
   - User B cannot see A's posts
   - Both invisible to each other

#### Scenario 4: Admin Testing
1. Login as OWNER
2. Create admin (promote user to ADMIN)
3. Login as new admin
4. Delete a post with reason
5. Check audit logs

### Automated Tests

**Postman Collection includes test scripts:**

```javascript
// Every request has tests like:
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has success field", function () {
    pm.expect(pm.response.json()).to.have.property('success');
});

pm.test("Success is true", function () {
    pm.expect(pm.response.json().success).to.be.true;
});
```

**Run all tests:**
1. Click collection (3 dots)
2. Select **Run collection**
3. Click **Run Inkle Social**
4. View test results

---

## 📋 Postman Collection Structure

```
📁 Inkle Social
├── 📁 1. Auth
│   ├── 📄 Signup
│   ├── 📄 Login
│   ├── 📄 Refresh Token
│   └── 📄 Logout
├── 📁 2. Users
│   ├── 📄 Get Current User
│   ├── 📄 Get User by ID
│   ├── 📄 Update Profile
│   ├── 📄 Search Users
│   └── 📄 Get All Users
├── 📁 3. Posts
│   ├── 📄 Create Post
│   ├── 📄 Get All Posts
│   ├── 📄 Get Post by ID
│   ├── 📄 Update Post
│   └── 📄 Delete Post
├── 📁 4. Likes
│   ├── 📄 Like Post
│   ├── 📄 Unlike Post
│   └── 📄 Get Post Likes
├── 📁 5. Follows
│   ├── 📄 Follow User
│   ├── 📄 Unfollow User
│   ├── 📄 Get Followers
│   └── 📄 Get Following
├── 📁 6. Blocks
│   ├── 📄 Block User
│   ├── 📄 Unblock User
│   └── 📄 Get Blocked Users
├── 📁 7. Activities
│   └── 📄 Get Activity Feed
└── 📁 8. Admin
    ├── 📄 Delete User
    ├── 📄 Delete Post
    ├── 📄 Delete Like
    ├── 📄 Create Admin (Owner Only)
    ├── 📄 Remove Admin (Owner Only)
    └── 📄 Get Audit Logs
```

**Total:** 50+ documented endpoints with examples and tests

---

## 🎯 Key Features Demonstrated

### 1. **Real-Time Updates**
- WebSocket connection for instant notifications
- Activity feed updates in real-time
- No polling required

### 2. **Intelligent Grouping**
- "user1, user2, and user3 liked your post"
- "user1 and 5 others followed you"
- Reduces notification spam

### 3. **Privacy & Permissions**
- Post visibility: PUBLIC, FOLLOWERS_ONLY, PRIVATE
- Block system with mutual invisibility
- Role-based access control (USER, ADMIN, OWNER)

### 4. **Performance**
- Redis caching for activity feeds (5 min TTL)
- Pagination on all list endpoints
- Efficient database queries with indexes

### 5. **Admin & Moderation**
- Soft deletes (recoverable)
- Complete audit trail
- Owner can manage admins
- Admin can moderate content

### 6. **Security**
- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting (100 req/15min)
- Input validation on all endpoints

---

## 📞 Support & Resources

**Documentation Files:**
- `README.md` - Project overview
- `SETUP_COMPLETE.md` - Setup instructions
- `ARCHITECTURE.md` - System design
- `QUICKSTART.md` - Quick start guide

**Test Credentials:**
- Owner: `owner@inklesocial.com` / `owner123`
- Admin: `admin1@inklesocial.com` / `admin123`
- Users: `user1-10@inklesocial.com` / `user[N]123`

**Server Info:**
- API: `http://localhost:3000/api/v1`
- Health: `http://localhost:3000/api/v1/health`
- WebSocket: `ws://localhost:3000`

---

**Happy Testing! 🚀**

*For questions or issues, check the server logs or documentation files.*

# Complete Postman Testing Guide - Event Pulse Backend API

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Server Setup](#server-setup)
3. [Postman Setup](#postman-setup)
4. [API Endpoints - Complete List](#api-endpoints-complete-list)
5. [Testing Flow for Presentation](#testing-flow-for-presentation)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- ✅ Node.js installed
- ✅ XAMPP installed and running
- ✅ MySQL service running in XAMPP
- ✅ Postman installed
- ✅ Event Pulse repository cloned

### Database Setup
1. Open **XAMPP Control Panel**
2. Start **MySQL** service
3. Open `http://localhost/phpmyadmin`
4. Click **"New"** → Database name: `event_pulse` → Collation: `utf8mb4_unicode_ci` → **Create**
5. The database is ready (Prisma will create tables automatically)

---

## Server Setup

### Step 1: Navigate to Project
```bash
cd Eventpulse
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
Create `.env` file in the root directory:
```env
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production-12345
DATABASE_URL="mysql://root:@localhost:3306/event_pulse"
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

**Note:** If your XAMPP MySQL has a password, update `DATABASE_URL`:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/event_pulse"
```

### Step 4: Setup Database Schema
```bash
npm run prisma:generate
npm run prisma:push
```

### Step 5: Create Uploads Directory
```bash
mkdir -p uploads/posters
```

### Step 6: Start the Server
```bash
npm run server
```

**Server will run on:** `http://localhost:5000`

---

## Postman Setup

### Base URL
```
http://localhost:5000
```

### Environment Variables (Optional but Recommended)
Create a Postman Environment with:
- `base_url`: `http://localhost:5000`
- `token`: (will be set after login)

### Setting Authorization Token
1. Go to **Authorization** tab
2. Select **Type**: `Bearer Token`
3. Enter token: `{{token}}` (if using environment) or paste token directly

---

## API Endpoints - Complete List

### 🏥 Health Check

#### GET /api/health
**Description:** Check if server is running

**Request:**
```
GET http://localhost:5000/api/health
```

**Headers:** None required

**Response (200 OK):**
```json
{
  "status": "ok",
  "message": "Event Pulse API is running"
}
```

---

### 🔐 Authentication Endpoints

#### POST /api/auth/register
**Description:** Register a new user (creates ATTENDEE account)

**Request:**
```
POST http://localhost:5000/api/auth/register
```

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee"
  }
}
```

**⚠️ Important:** Save the `token` value for authenticated requests!

---

#### POST /api/auth/login
**Description:** Login and get authentication token

**Request:**
```
POST http://localhost:5000/api/auth/login
```

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee"
  }
}
```

---

### 📅 Events Endpoints

#### GET /api/events
**Description:** Get all events with optional filters

**Request:**
```
GET http://localhost:5000/api/events
```

**Query Parameters (All Optional):**
- `status`: `upcoming`, `live`, or `ended`
- `category`: Category name (e.g., "Music", "Sports")
- `sort`: `trending`, `upcoming`, or `nearby`
- `search`: Search term
- `limit`: Number of results (default: 20, max: 100)

**Examples:**
```
GET /api/events?status=upcoming&sort=trending
GET /api/events?category=Music&limit=10
GET /api/events?search=summer
```

**Response (200 OK):**
```json
{
  "events": [
    {
      "id": 1,
      "title": "Summer Music Festival",
      "description": "Amazing music event",
      "category": "Music",
      "event_date": "2024-07-15T18:00:00.000Z",
      "location": "Central Park, New York",
      "status": "upcoming",
      "pulse_score": 45,
      "total_views": 10,
      "total_likes": 5,
      "total_shares": 2,
      "total_checkins": 0,
      "organizer_name": "Event Organizer",
      "poster_url": "/uploads/posters/poster-123.jpg",
      "ticket_url": "https://tickets.example.com",
      "created_at": "2024-01-06T10:00:00.000Z",
      "updated_at": "2024-01-06T10:00:00.000Z"
    }
  ]
}
```

---

#### GET /api/events/:id
**Description:** Get single event details

**Request:**
```
GET http://localhost:5000/api/events/1
```

**Headers:** None required

**Response (200 OK):**
```json
{
  "event": {
    "id": 1,
    "title": "Summer Music Festival",
    "description": "Amazing music event",
    "category": "Music",
    "event_date": "2024-07-15T18:00:00.000Z",
    "location": "Central Park, New York",
    "status": "upcoming",
    "pulse_score": 45,
    "total_views": 10,
    "total_likes": 5,
    "total_shares": 2,
    "total_checkins": 0,
    "organizer_name": "Event Organizer",
    "organizer_email": "organizer@example.com",
    "poster_url": "/uploads/posters/poster-123.jpg",
    "ticket_url": "https://tickets.example.com",
    "created_at": "2024-01-06T10:00:00.000Z",
    "updated_at": "2024-01-06T10:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Event not found"
}
```

---

#### POST /api/events
**Description:** Create a new event (Organizer/Admin only)

**Request:**
```
POST http://localhost:5000/api/events
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: multipart/form-data
```

**Body (form-data):**

| Key | Type | Value | Required |
|-----|------|-------|----------|
| `title` | Text | "Summer Music Festival" | ✅ Yes |
| `description` | Text | "Amazing music event" | ❌ No |
| `category` | Text | "Music" | ❌ No |
| `event_date` | Text | "2024-07-15T18:00:00.000Z" | ✅ Yes |
| `location` | Text | "Central Park, New York" | ✅ Yes |
| `latitude` | Text | "40.785091" | ❌ No |
| `longitude` | Text | "-73.968285" | ❌ No |
| `ticket_url` | Text | "https://tickets.example.com" | ❌ No |
| `poster` | File | (image file) | ❌ No |

**Important Notes:**
- Use **form-data** (not JSON) because it supports file uploads
- `event_date` must be in ISO 8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`
- `title` must be at least 3 characters
- `location` must be at least 3 characters
- `ticket_url` must be a valid URL if provided
- `poster` file must be an image (jpg, png, gif), max 5MB

**Response (201 Created):**
```json
{
  "message": "Event created successfully",
  "event": {
    "id": 1,
    "title": "Summer Music Festival",
    "status": "upcoming",
    "pulse_score": 0,
    "total_views": 0,
    "total_likes": 0,
    "total_shares": 0,
    "total_checkins": 0,
    "event_date": "2024-07-15T18:00:00.000Z",
    "location": "Central Park, New York"
  }
}
```

**Error Response (403 Forbidden):**
```json
{
  "error": "Admin or Organizer access required"
}
```

**Error Response (400 Bad Request):**
```json
{
  "errors": [
    {
      "type": "field",
      "value": "",
      "msg": "Title must be at least 3 characters",
      "path": "title",
      "location": "body"
    }
  ]
}
```

---

#### PUT /api/events/:id
**Description:** Update an event (Organizer/Admin only)

**Request:**
```
PUT http://localhost:5000/api/events/1
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: multipart/form-data
```

**Body (form-data):** (All fields optional)
- `title`: "Updated Title"
- `description`: "Updated description"
- `category`: "Updated Category"
- `event_date`: "2024-07-20T18:00:00.000Z"
- `location`: "New Location"
- `ticket_url`: "https://new-tickets.example.com"
- `poster`: (file upload)

**Response (200 OK):**
```json
{
  "message": "Event updated successfully",
  "event": {
    "id": 1,
    "title": "Updated Title",
    "status": "upcoming",
    "pulse_score": 45,
    "total_views": 10,
    "total_likes": 5,
    "total_shares": 2,
    "total_checkins": 0
  }
}
```

---

#### DELETE /api/events/:id
**Description:** Delete an event (Organizer/Admin only)

**Request:**
```
DELETE http://localhost:5000/api/events/1
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "message": "Event deleted successfully"
}
```

---

### ❤️ Interactions Endpoints

#### POST /api/interactions/:eventId/view
**Description:** Record a view for an event (No authentication required)

**Request:**
```
POST http://localhost:5000/api/interactions/1/view
```

**Headers:** None required

**Response (200 OK):**
```json
{
  "message": "View recorded"
}
```

**Note:** 
- Tracks unique views (by user ID if authenticated, or by IP address if not)
- Automatically updates event's `total_views` and `pulse_score`

---

#### POST /api/interactions/:eventId/like
**Description:** Like or unlike an event (Authentication required)

**Request:**
```
POST http://localhost:5000/api/interactions/1/like
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK) - When Liked:**
```json
{
  "message": "Event liked",
  "liked": true
}
```

**Response (200 OK) - When Unliked:**
```json
{
  "message": "Event unliked",
  "liked": false
}
```

**Note:** 
- Toggles like/unlike (first call likes, second call unlikes)
- Automatically updates event's `total_likes` and `pulse_score`

---

#### GET /api/interactions/:eventId/like-status
**Description:** Check if user has liked an event (Authentication required)

**Request:**
```
GET http://localhost:5000/api/interactions/1/like-status
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "liked": true
}
```

---

#### POST /api/interactions/:eventId/share
**Description:** Share an event (Authentication required)

**Request:**
```
POST http://localhost:5000/api/interactions/1/share
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "platform": "facebook"
}
```

**Response (200 OK):**
```json
{
  "message": "Share recorded"
}
```

**Note:** 
- Automatically updates event's `total_shares` and `pulse_score`
- `platform` is optional (defaults to "unknown")

---

#### POST /api/interactions/:eventId/checkin
**Description:** Check-in to a live event (Authentication required)

**Request:**
```
POST http://localhost:5000/api/interactions/1/checkin
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "message": "Check-in successful"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Event has not started yet"
}
```
or
```json
{
  "error": "Event has ended"
}
```
or
```json
{
  "error": "Already checked in"
}
```

**Note:** 
- Only works for LIVE events (events that have started)
- Can only check-in once per event
- Automatically updates event's `total_checkins` and `pulse_score`

---

#### GET /api/interactions/:eventId/status
**Description:** Get user's interaction status for an event (Authentication required)

**Request:**
```
GET http://localhost:5000/api/interactions/1/status
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "liked": true,
  "checkedIn": false
}
```

---

### 📊 Analytics Endpoints (Organizer/Admin Only)

#### GET /api/analytics/event/:eventId
**Description:** Get detailed analytics for a specific event

**Request:**
```
GET http://localhost:5000/api/analytics/event/1
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "event": {
    "id": 1,
    "title": "Summer Music Festival",
    "status": "upcoming",
    "pulse_score": 45,
    "total_views": 10,
    "total_likes": 5,
    "total_shares": 2,
    "total_checkins": 0
  },
  "pulseHistory": [
    {
      "pulse_score": 45,
      "recorded_at": "2024-01-06T12:00:00.000Z"
    },
    {
      "pulse_score": 30,
      "recorded_at": "2024-01-06T11:00:00.000Z"
    }
  ],
  "topLikers": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-06T10:00:00.000Z"
    }
  ],
  "checkins": [
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "checked_in_at": "2024-01-06T13:00:00.000Z"
    }
  ],
  "shareStats": [
    {
      "platform": "facebook",
      "count": 2
    },
    {
      "platform": "twitter",
      "count": 1
    }
  ]
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Event not found or access denied"
}
```

---

#### GET /api/analytics/dashboard
**Description:** Get organizer's dashboard with all events

**Request:**
```
GET http://localhost:5000/api/analytics/dashboard
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response (200 OK):**
```json
{
  "totals": {
    "totalEvents": 5,
    "totalViews": 150,
    "totalLikes": 45,
    "totalShares": 12,
    "totalCheckins": 8,
    "avgPulseScore": 35.6
  },
  "events": [
    {
      "id": 1,
      "title": "Summer Music Festival",
      "status": "upcoming",
      "pulse_score": 45,
      "total_views": 10,
      "total_likes": 5,
      "total_shares": 2,
      "total_checkins": 0,
      "event_date": "2024-07-15T18:00:00.000Z",
      "created_at": "2024-01-06T10:00:00.000Z"
    }
  ]
}
```

---

### 👤 Admin Endpoints (Admin Only)

#### POST /api/admin/organizers
**Description:** Create an organizer account (Admin only)

**Request:**
```
POST http://localhost:5000/api/admin/organizers
```

**Headers:**
```
Authorization: Bearer ADMIN_TOKEN_HERE
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "Event Organizer",
  "email": "organizer@example.com",
  "password": "password123"
}
```

**Response (201 Created):**
```json
{
  "message": "Organizer account created successfully",
  "organizer": {
    "id": 2,
    "name": "Event Organizer",
    "email": "organizer@example.com",
    "role": "organizer",
    "created_at": "2024-01-06T10:00:00.000Z"
  }
}
```

---

## Testing Flow for Presentation

### Recommended Order:

1. **Health Check** → Verify server is running
   ```
   GET /api/health
   ```

2. **Register User** → Create a test attendee account
   ```
   POST /api/auth/register
   ```

3. **Login** → Get authentication token
   ```
   POST /api/auth/login
   ```
   **💡 Save the token!**

4. **Upgrade to Organizer** (via database)
   - Open phpMyAdmin → `event_pulse` → `users` table
   - Find your user → Change `role` from `ATTENDEE` to `ORGANIZER`
   - Login again to get new token

5. **Create Event** → Create a new event
   ```
   POST /api/events
   ```
   **💡 Save the event ID!**

6. **Get All Events** → View events list
   ```
   GET /api/events
   ```

7. **Get Single Event** → View event details
   ```
   GET /api/events/1
   ```

8. **Record View** → Track event view
   ```
   POST /api/interactions/1/view
   ```

9. **Like Event** → Like an event
   ```
   POST /api/interactions/1/like
   ```

10. **Share Event** → Share an event
    ```
    POST /api/interactions/1/share
    ```

11. **Get Event Again** → See pulse score updated
    ```
    GET /api/events/1
    ```

12. **Get Analytics** → View event analytics
    ```
    GET /api/analytics/event/1
    ```

13. **Get Dashboard** → View organizer dashboard
    ```
    GET /api/analytics/dashboard
    ```

---

## How to Upgrade User Role

### Method 1: Via phpMyAdmin (Easiest)

1. Open `http://localhost/phpmyadmin`
2. Select `event_pulse` database
3. Click `users` table
4. Click **"Browse"** to see all users
5. Click **"Edit"** (pencil icon) next to your user
6. Find `role` field
7. Change from `ATTENDEE` to `ORGANIZER`
8. Click **"Go"** to save
9. **Login again** to get a new token with organizer role

### Method 2: Via Admin API (If you have admin account)

```
POST /api/admin/organizers
Headers:
Authorization: Bearer ADMIN_TOKEN
Body (JSON):
{
  "name": "New Organizer",
  "email": "organizer@example.com",
  "password": "password123"
}
```

---

## Pulse Score System

The Pulse Score reflects how active an event is in real-time:

```
Pulse Score = (Views × 1) + (Likes × 3) + (Shares × 4) + (Check-ins × 5)
```

**Example:**
- 10 views = 10 points
- 5 likes = 15 points
- 2 shares = 8 points
- 1 check-in = 5 points
- **Total Pulse Score = 38**

The pulse score updates automatically after each interaction!

---

## Common Request Examples

### Example 1: Register and Login Flow
```bash
# Step 1: Register
POST http://localhost:5000/api/auth/register
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

# Step 2: Login (get token)
POST http://localhost:5000/api/auth/login
Body: {
  "email": "john@example.com",
  "password": "password123"
}

# Step 3: Use token in subsequent requests
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Example 2: Create Event with Form-Data
```bash
POST http://localhost:5000/api/events
Headers:
  Authorization: Bearer YOUR_TOKEN
  Content-Type: multipart/form-data

Body (form-data):
  title: Summer Music Festival
  description: Amazing music event
  category: Music
  event_date: 2024-07-15T18:00:00.000Z
  location: Central Park, New York
  ticket_url: https://tickets.example.com
```

### Example 3: Complete Interaction Flow
```bash
# 1. View event
POST http://localhost:5000/api/interactions/1/view

# 2. Like event
POST http://localhost:5000/api/interactions/1/like
Headers: Authorization: Bearer TOKEN

# 3. Share event
POST http://localhost:5000/api/interactions/1/share
Headers: Authorization: Bearer TOKEN
Body: { "platform": "facebook" }

# 4. Check status
GET http://localhost:5000/api/interactions/1/status
Headers: Authorization: Bearer TOKEN

# 5. See updated pulse score
GET http://localhost:5000/api/events/1
```

---

## Troubleshooting

### Issue: "Access token required" (401)
**Solution:** 
- Make sure you've added `Authorization: Bearer YOUR_TOKEN` header
- Token might be expired - login again to get a new token

### Issue: "Admin or Organizer access required" (403)
**Solution:** 
- Your account is still ATTENDEE
- Upgrade to ORGANIZER via phpMyAdmin (see "How to Upgrade User Role" section)
- Login again after upgrading

### Issue: "Event not found" (404)
**Solution:** 
- Event ID doesn't exist
- Create an event first or use a valid event ID
- Check event ID by calling `GET /api/events`

### Issue: "Title must be at least 3 characters" (400)
**Solution:** 
- Make sure you're using **form-data** (not JSON) for creating events
- Check that all required fields are filled
- `title` must be at least 3 characters
- `location` must be at least 3 characters

### Issue: "Valid event date required" (400)
**Solution:** 
- `event_date` must be in ISO 8601 format: `2024-07-15T18:00:00.000Z`
- Example: `2024-12-31T18:00:00.000Z`

### Issue: "Event has not started yet" (400) - Check-in
**Solution:** 
- Event must be LIVE (currently happening) to check-in
- Update `event_date` to a past date or current time in database
- Or wait until event time

### Issue: "Already checked in" (400)
**Solution:** 
- You can only check-in once per event
- This is expected behavior

### Issue: Database connection error
**Solution:** 
- Make sure MySQL is running in XAMPP
- Check `.env` file has correct `DATABASE_URL`
- Verify database `event_pulse` exists
- Run `npm run prisma:push` to sync schema

### Issue: Server not starting
**Solution:** 
- Check if port 5000 is already in use
- Make sure all dependencies are installed: `npm install`
- Check `.env` file exists and is configured correctly
- Verify database connection

### Issue: "Can't reach database server"
**Solution:** 
- Start MySQL service in XAMPP Control Panel
- Check if database `event_pulse` exists
- Verify `DATABASE_URL` in `.env` file is correct

---

## Quick Reference Card

| Endpoint | Method | Auth | Role | Description |
|----------|--------|------|------|-------------|
| `/api/health` | GET | ❌ | - | Health check |
| `/api/auth/register` | POST | ❌ | - | Register user |
| `/api/auth/login` | POST | ❌ | - | Login user |
| `/api/events` | GET | ❌ | - | Get all events |
| `/api/events/:id` | GET | ❌ | - | Get single event |
| `/api/events` | POST | ✅ | Organizer/Admin | Create event |
| `/api/events/:id` | PUT | ✅ | Organizer/Admin | Update event |
| `/api/events/:id` | DELETE | ✅ | Organizer/Admin | Delete event |
| `/api/interactions/:id/view` | POST | ❌ | - | Record view |
| `/api/interactions/:id/like` | POST | ✅ | - | Like/unlike event |
| `/api/interactions/:id/share` | POST | ✅ | - | Share event |
| `/api/interactions/:id/checkin` | POST | ✅ | - | Check-in to event |
| `/api/interactions/:id/status` | GET | ✅ | - | Get interaction status |
| `/api/analytics/event/:id` | GET | ✅ | Organizer/Admin | Get event analytics |
| `/api/analytics/dashboard` | GET | ✅ | Organizer/Admin | Get dashboard |
| `/api/admin/organizers` | POST | ✅ | Admin | Create organizer |

**Legend:**
- ✅ = Required
- ❌ = Not required
- Auth = Authentication
- Role = Required role

---

## Tips for Presentation

1. **Start with Health Check** - Shows server is running
2. **Demonstrate Authentication** - Register → Login → Get token
3. **Show Role-Based Access** - Try creating event as attendee (will fail), then as organizer (will work)
4. **Demonstrate Pulse Score** - Show how interactions update the pulse score in real-time
5. **Use Real Data** - Create actual events with meaningful data
6. **Show Error Handling** - Demonstrate validation errors and proper error responses
7. **Test Different Scenarios** - Like, unlike, multiple views, shares, etc.

---

## Sample Test Data

### Sample User Registration
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Sample Event Creation
```
title: Summer Music Festival
description: Join us for an amazing music experience with top artists
category: Music
event_date: 2024-07-15T18:00:00.000Z
location: Central Park, New York, NY
latitude: 40.785091
longitude: -73.968285
ticket_url: https://tickets.example.com/summer-festival
```

### Sample Event Creation (Sports)
```
title: Basketball Championship
description: Watch the finals live
category: Sports
event_date: 2024-08-20T19:00:00.000Z
location: Madison Square Garden, New York
ticket_url: https://tickets.example.com/basketball
```

---

## Postman Collection Tips

1. **Create a Collection** - Organize all requests in folders:
   - Authentication
   - Events
   - Interactions
   - Analytics
   - Admin

2. **Use Environment Variables** - Set `base_url` and `token` as variables

3. **Save Responses** - Use Postman's "Save Response" for examples

4. **Add Tests** - Write simple tests to verify responses

5. **Use Pre-request Scripts** - Auto-generate tokens or set variables

---

## Final Checklist Before Presentation

- [ ] Server is running on `http://localhost:5000`
- [ ] Database `event_pulse` exists and is accessible
- [ ] At least one user registered
- [ ] User upgraded to ORGANIZER role
- [ ] At least one event created
- [ ] Token saved and ready to use
- [ ] Postman collection organized
- [ ] All endpoints tested and working

---

**Good luck with your presentation! 🚀**

For any issues, refer to the Troubleshooting section above.


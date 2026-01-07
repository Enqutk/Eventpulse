# Postman Testing Guide for Event Pulse Backend

## 🚀 Quick Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create .env File
Create a `.env` file in the root directory with:
```env
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production
DATABASE_URL="mysql://root:password@localhost:3306/event_pulse"
CLIENT_URL=http://localhost:3000
```

### Step 3: Setup Database
```bash
npm run prisma:generate
npm run prisma:push
```

### Step 4: Create Uploads Directory
```bash
mkdir -p uploads/posters
```

### Step 5: Start Backend Server
```bash
npm run server
```

Server will run on: `http://localhost:5000`

---

## 📋 Postman Collection Setup

### Base URL
```
http://localhost:5000
```

### Environment Variables in Postman
Create a Postman Environment with:
- `base_url`: `http://localhost:5000`
- `token`: (will be set after login)

---

## 🔐 1. AUTHENTICATION ENDPOINTS

### 1.1 Register User (Attendee)
**POST** `/api/auth/register`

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

**Expected Response:**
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

**💡 Save the token** - Copy the `token` value and save it as an environment variable `token` in Postman.

---

### 1.2 Login
**POST** `/api/auth/login`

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

**Expected Response:**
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

**💡 Update token** - Save the new token in your Postman environment.

---

## 📅 2. EVENTS ENDPOINTS

### 2.1 Get All Events
**GET** `/api/events`

**Query Parameters (Optional):**
- `status`: `upcoming`, `live`, or `ended`
- `category`: Category name (e.g., "Music", "Sports")
- `sort`: `trending`, `upcoming`, or `nearby`
- `search`: Search term
- `limit`: Number of results (default: 20)

**Example:**
```
GET /api/events?status=upcoming&sort=trending&limit=10
```

**Expected Response:**
```json
{
  "events": [
    {
      "id": 1,
      "title": "Summer Music Festival",
      "description": "Amazing music event",
      "category": "Music",
      "event_date": "2024-07-15T18:00:00.000Z",
      "location": "Central Park",
      "status": "upcoming",
      "pulse_score": 45,
      "total_views": 10,
      "total_likes": 5,
      "total_shares": 2,
      "total_checkins": 0,
      "organizer_name": "Event Organizer"
    }
  ]
}
```

---

### 2.2 Get Single Event
**GET** `/api/events/:id`

**Example:**
```
GET /api/events/1
```

**Expected Response:**
```json
{
  "event": {
    "id": 1,
    "title": "Summer Music Festival",
    "description": "Amazing music event",
    "category": "Music",
    "event_date": "2024-07-15T18:00:00.000Z",
    "location": "Central Park",
    "status": "upcoming",
    "pulse_score": 45,
    "organizer_name": "Event Organizer",
    "organizer_email": "organizer@example.com"
  }
}
```

---

### 2.3 Create Event (Requires Organizer/Admin Token)
**POST** `/api/events`

**Headers:**
```
Content-Type: multipart/form-data
Authorization: Bearer {{token}}
```

**Body (form-data):**
- `title`: "Summer Music Festival" (required)
- `description`: "Amazing music event" (optional)
- `category`: "Music" (optional)
- `event_date`: "2024-07-15T18:00:00.000Z" (required, ISO 8601 format)
- `location`: "Central Park, New York" (required)
- `latitude`: "40.785091" (optional)
- `longitude`: "-73.968285" (optional)
- `ticket_url`: "https://tickets.example.com" (optional, must be valid URL)
- `poster`: (file upload, optional, max 5MB, images only)

**Example Body:**
```
title: Summer Music Festival
description: Join us for an amazing music experience
category: Music
event_date: 2024-07-15T18:00:00.000Z
location: Central Park, New York
latitude: 40.785091
longitude: -73.968285
ticket_url: https://tickets.example.com
poster: [Select File]
```

**Expected Response:**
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
    "total_checkins": 0
  }
}
```

**⚠️ Note:** You need an ORGANIZER or ADMIN account to create events. Regular attendees cannot create events.

---

### 2.4 Update Event (Requires Organizer/Admin Token)
**PUT** `/api/events/:id`

**Headers:**
```
Content-Type: multipart/form-data
Authorization: Bearer {{token}}
```

**Body (form-data):** (All fields optional)
- `title`: "Updated Title"
- `description`: "Updated description"
- `category`: "Updated Category"
- `event_date`: "2024-07-20T18:00:00.000Z"
- `location`: "New Location"
- `ticket_url`: "https://new-tickets.example.com"
- `poster`: (file upload)

**Example:**
```
PUT /api/events/1
```

---

### 2.5 Delete Event (Requires Organizer/Admin Token)
**DELETE** `/api/events/:id`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
DELETE /api/events/1
```

**Expected Response:**
```json
{
  "message": "Event deleted successfully"
}
```

---

## ❤️ 3. INTERACTIONS ENDPOINTS

### 3.1 Record View (No Auth Required)
**POST** `/api/interactions/:eventId/view`

**Example:**
```
POST /api/interactions/1/view
```

**Expected Response:**
```json
{
  "message": "View recorded"
}
```

---

### 3.2 Like/Unlike Event (Requires Auth)
**POST** `/api/interactions/:eventId/like`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
POST /api/interactions/1/like
```

**Expected Response (Liked):**
```json
{
  "message": "Event liked",
  "liked": true
}
```

**Expected Response (Unliked):**
```json
{
  "message": "Event unliked",
  "liked": false
}
```

---

### 3.3 Check Like Status (Requires Auth)
**GET** `/api/interactions/:eventId/like-status`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
GET /api/interactions/1/like-status
```

**Expected Response:**
```json
{
  "liked": true
}
```

---

### 3.4 Share Event (Requires Auth)
**POST** `/api/interactions/:eventId/share`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{token}}
```

**Body (JSON):**
```json
{
  "platform": "facebook"
}
```

**Example:**
```
POST /api/interactions/1/share
```

**Expected Response:**
```json
{
  "message": "Share recorded"
}
```

---

### 3.5 Check-in to Event (Requires Auth)
**POST** `/api/interactions/:eventId/checkin`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
POST /api/interactions/1/checkin
```

**Expected Response:**
```json
{
  "message": "Check-in successful"
}
```

**⚠️ Note:** Check-in only works for LIVE events or events that have started.

---

### 3.6 Get User Interaction Status (Requires Auth)
**GET** `/api/interactions/:eventId/status`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
GET /api/interactions/1/status
```

**Expected Response:**
```json
{
  "liked": true,
  "checkedIn": false
}
```

---

## 📊 4. ANALYTICS ENDPOINTS (Organizer/Admin Only)

### 4.1 Get Event Analytics
**GET** `/api/analytics/event/:eventId`

**Headers:**
```
Authorization: Bearer {{token}}
```

**Example:**
```
GET /api/analytics/event/1
```

**Expected Response:**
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
  "checkins": [],
  "

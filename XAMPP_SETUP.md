# XAMPP Database Setup Guide

This guide will help you set up the Event Pulse database in XAMPP.

## Prerequisites
- XAMPP installed and running
- MySQL service started in XAMPP Control Panel

## Step 1: Start XAMPP Services

1. Open **XAMPP Control Panel**
2. Start **Apache** (if needed for phpMyAdmin)
3. Start **MySQL** service

## Step 2: Access phpMyAdmin

1. Open your web browser
2. Go to: `http://localhost/phpmyadmin`
3. You should see the phpMyAdmin interface

## Step 3: Create the Database

### Option A: Using phpMyAdmin Interface

1. Click on **"New"** in the left sidebar
2. Enter database name: `event_pulse`
3. Select collation: `utf8mb4_general_ci` (or `utf8mb4_unicode_ci`)
4. Click **"Create"**

### Option B: Using SQL Query

1. Click on **"SQL"** tab in phpMyAdmin
2. Run this command:
```sql
CREATE DATABASE IF NOT EXISTS event_pulse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Step 4: Import the Database Schema

### Option A: Import SQL File

1. Select the `event_pulse` database from the left sidebar
2. Click on the **"Import"** tab
3. Click **"Choose File"** button
4. Navigate to: `event-pulse-enku/server/config/database.sql`
5. Click **"Go"** to import

### Option B: Copy-Paste SQL

1. Select the `event_pulse` database from the left sidebar
2. Click on the **"SQL"** tab
3. Open the file: `server/config/database.sql`
4. Copy all the SQL content
5. Paste it into the SQL query box
6. Click **"Go"** to execute

## Step 5: Verify Database Setup

After importing, you should see these tables:
- ✅ `users`
- ✅ `events`
- ✅ `event_views`
- ✅ `event_likes`
- ✅ `event_shares`
- ✅ `event_checkins`
- ✅ `pulse_history`
- ✅ `event_comments` (if included in schema)

## Step 6: Configure Environment Variables

The `.env` file has been created with default XAMPP settings:
```
DATABASE_URL="mysql://root:@localhost:3306/event_pulse"
```

**Note:** If your XAMPP MySQL has a password, update the `.env` file:
```
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/event_pulse"
```

## Step 7: Generate Prisma Client

After setting up the database, run:
```bash
npm run prisma:generate
npm run prisma:push
```

This will:
- Generate the Prisma Client based on your schema
- Sync the Prisma schema with your database

## Troubleshooting

### MySQL Connection Error
- Make sure MySQL service is running in XAMPP
- Check if port 3306 is not being used by another service
- Verify username/password in `.env` file

### Database Not Found
- Make sure you created the database `event_pulse`
- Check database name spelling in `.env` file

### Import Errors
- Make sure you selected the `event_pulse` database before importing
- Check for any syntax errors in the SQL file
- Try importing table by table if bulk import fails

## Next Steps

After database setup is complete:
1. Install dependencies: `npm run install-all`
2. Start the development server: `npm run dev`

The backend will run on `http://localhost:5000`
The frontend will run on `http://localhost:3000`


# Prisma Database Reset Guide

This guide explains how to reset your Prisma database and start fresh.

## 🚀 Quick Reset (Easiest Method)

Simply run:

```bash
npm run reset
```

Or:

```bash
npm run fresh
```

This will:
1. ✅ Drop all tables
2. ✅ Recreate all tables from schema
3. ✅ Generate Prisma Client
4. ✅ Seed the database (create admin account)

**That's it!** Your database is now fresh and ready to use.

## Alternative Methods

### Option 1: Using Prisma Migrate Reset

If you're using migrations:

```bash
npx prisma migrate reset
```

This command will:
1. Drop the database (if it exists)
2. Create a new database
3. Apply all migrations
4. Run the seed script (if configured)

**Note**: This requires migrations to be set up. If you haven't created migrations yet, use the reset script above.

### Option 2: Manual Reset (Step by Step)

If you prefer to do it manually:

```bash
# 1. Drop and recreate database
npx prisma db push --force-reset

# 2. Push schema again
npx prisma db push

# 3. Generate Prisma Client
npm run prisma:generate

# 4. Run seed script
npm run seed
```

## Step-by-Step Manual Reset

### 1. Drop the Database (MySQL)

Connect to MySQL and drop the database:

```bash
mysql -u root -p
```

Then in MySQL:
```sql
DROP DATABASE IF EXISTS event_pulse;
CREATE DATABASE event_pulse;
EXIT;
```

### 2. Reset Prisma Schema

```bash
# Push schema to database (creates all tables)
npm run prisma:push

# Generate Prisma Client
npm run prisma:generate
```

### 3. Run Seed Script

```bash
npm run seed
```

This creates the admin account.

## Using Migrations (Production Approach)

### 1. Create Initial Migration

```bash
npx prisma migrate dev --name init
```

### 2. Reset with Migrations

```bash
npx prisma migrate reset
```

This will:
- Drop database
- Recreate database
- Apply all migrations
- Run seed script

## Alternative: Quick Reset Script

Create a file `scripts/reset-db.js`:

```javascript
const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('⚠️  This will DELETE ALL DATA. Are you sure? (yes/no): ', (answer) => {
  if (answer.toLowerCase() === 'yes') {
    console.log('🔄 Resetting database...');
    try {
      execSync('npx prisma db push --force-reset', { stdio: 'inherit' });
      execSync('npx prisma db push', { stdio: 'inherit' });
      execSync('npm run prisma:generate', { stdio: 'inherit' });
      execSync('npm run seed', { stdio: 'inherit' });
      console.log('✅ Database reset complete!');
    } catch (error) {
      console.error('❌ Error resetting database:', error);
    }
  } else {
    console.log('❌ Reset cancelled.');
  }
  rl.close();
});
```

Then add to package.json:
```json
"reset": "node scripts/reset-db.js"
```

## Important Notes

⚠️ **WARNING**: Resetting the database will:
- Delete ALL data
- Delete ALL users (including admin)
- Delete ALL events
- Delete ALL interactions

✅ **After Reset**:
- Run `npm run seed` to recreate admin account
- All other data must be recreated manually or through your application

## Troubleshooting

### Error: "Database does not exist"
- Create the database first: `CREATE DATABASE event_pulse;`

### Error: "Migration not found"
- Use `prisma db push` instead of `prisma migrate reset`
- Or create initial migration: `npx prisma migrate dev --name init`

### Error: "Cannot connect to database"
- Check `DATABASE_URL` in `.env`
- Ensure MySQL server is running
- Verify credentials are correct

## Recommended Workflow

### For Development:
```bash
# Quick reset (recommended)
npm run reset
```

### For Production:
```bash
# Use migrations
npx prisma migrate reset
```

## What Gets Reset?

When you run `npm run reset`, the following happens:

1. **All tables are dropped** - This deletes:
   - All users (including admin)
   - All events
   - All interactions (views, likes, shares, check-ins)
   - All analytics data

2. **Schema is reapplied** - Tables are recreated from `prisma/schema.prisma`

3. **Admin account is created** - Default credentials:
   - Email: `admin@eventpulse.com`
   - Password: `admin123`

⚠️ **Warning**: This is a destructive operation! All data will be lost.


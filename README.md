# Event Pulse

Event Discovery & Analytics Platform with Real-time Pulse Score.

## Unified Next.js Application

The project has been migrated to a full-stack Next.js application. The Express server has been integrated into Next.js Route Handlers.

### Tech Stack
- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes (Route Handlers)
- **Database**: MySQL with Prisma ORM
- **Real-time**: Socket.io (via Custom Server)

### Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory and add your settings (refer to `.env.example`).

3. **Database Setup**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

The application runs on [http://localhost:3000](http://localhost:3000).

### Features
- Real-time **Pulse Score** calculation.
- Live event tracking and analytics.
- Integrated Socket.io for live updates.
- Role-based access control (Admin, Organizer, Attendee).

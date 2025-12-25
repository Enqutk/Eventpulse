# Event Pulse

Event Discovery & Analytics Platform with Real-time Pulse Score

## Overview

Event Pulse is a real-time event discovery platform that turns user engagement into a live pulse score, helping people find what's happening now and helping organizers understand true event impact.

## Features

### For Attendees
- 🔍 Discover trending, nearby, and upcoming events
- ❤️ Like and share events
- ✅ Check-in to live events
- 📊 View real-time pulse scores

### For Organizers
- ➕ Create and manage events
- 📊 Analytics dashboard with engagement metrics
- 📈 Real-time pulse score tracking
- 📢 Shareable event links

## Pulse Score System

The Pulse Score reflects how active an event is in real time:

```
Pulse Score = (Views × 1) + (Likes × 3) + (Shares × 4) + (Check-ins × 5)
```

- Updates instantly after interactions
- Higher score = higher visibility
- Real-time updates via WebSocket

## Technology Stack

- **Backend**: Node.js + Express
- **Database**: MySQL with Prisma ORM
- **Frontend**: Next.js (React)
- **Real-time**: Socket.io
- **Authentication**: JWT

## Installation

> **Quick Start**: See [SETUP.md](./SETUP.md) for detailed setup instructions.
> **Prisma Setup**: See [PRISMA_SETUP.md](./PRISMA_SETUP.md) for Prisma-specific setup.

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd event-pulse
```

2. **Install dependencies**
```bash
npm run install-all
```

Or manually:
```bash
npm install
cd client && npm install && cd ..
```

3. **Database Setup with Prisma**
   - Create a MySQL database
   - Create `.env` file with `DATABASE_URL`:
   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/event_pulse"
   ```
   - Generate Prisma Client and push schema:
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

   See [PRISMA_SETUP.md](./PRISMA_SETUP.md) for detailed instructions.

4. **Configure Environment**
   - Backend: Create `.env` in root (see `.env.example`)
   - Frontend: Create `client/.env.local` (see `client/.env.local.example`)

5. **Create uploads directory**
```bash
mkdir -p uploads/posters
```

6. **Start the development server**
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend client on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Events
- `GET /api/events` - Get all events (with filters)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (Organizer only)
- `PUT /api/events/:id` - Update event (Organizer only)
- `DELETE /api/events/:id` - Delete event (Organizer only)

### Interactions
- `POST /api/interactions/:eventId/view` - Record view
- `POST /api/interactions/:eventId/like` - Like/Unlike event
- `POST /api/interactions/:eventId/share` - Share event
- `POST /api/interactions/:eventId/checkin` - Check-in to event
- `GET /api/interactions/:eventId/status` - Get user interaction status

### Analytics
- `GET /api/analytics/event/:eventId` - Get event analytics (Organizer only)
- `GET /api/analytics/dashboard` - Get organizer dashboard

## Project Structure

```
event-pulse/
├── prisma/
│   └── schema.prisma          # Prisma schema definition
├── server/
│   ├── config/
│   │   └── database.js        # Prisma client instance
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── interactions.js
│   │   └── analytics.js
│   ├── utils/
│   │   └── pulseEngine.js
│   └── index.js
├── client/
│   └── (Next.js frontend)
├── uploads/
│   └── posters/
├── .env
├── .env.example
├── package.json
└── README.md
```

## Event Status Lifecycle

- **Upcoming**: Event is scheduled
- **Live**: Event is currently happening
- **Ended**: Event has finished

## Development

### Running in Development Mode
```bash
npm run dev
```

### Running Backend Only
```bash
npm run server
```

### Running Frontend Only
```bash
npm run client
```

### Prisma Commands
```bash
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate    # Create and apply migrations
npm run prisma:push       # Push schema to database (dev)
npm run prisma:studio     # Open Prisma Studio (database GUI)
```

## License

MIT

## Future Enhancements

- QR-based check-in
- AI-powered event recommendations
- Event heatmap by location
- Sponsored events
- Post-event feedback & ratings

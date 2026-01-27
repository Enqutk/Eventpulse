# Ethio Events

The heartbeat of Ethiopia's event scene. Discover, track, and be part of extraordinary experiences with real-time analytics and pulse scores.

### Developed By
- **Fasika sisay** (1406907) - Lead Developer
- **Melat kassa** (1501423) - UI/UX Designer
- **Selamawit tilahun** (1501630) - Backend Engineer
- **Natnael dereje** (1503025) - Frontend Developer
- **Mujehid teha** (1406655) - Project Coordinator

### Tech Stack
- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js Route Handlers
- **Database**: MySQL with Prisma ORM
- **Real-time**: Socket.io Custom Integration
- **Design**: Premium Glassmorphic Aesthetic

### Key Features
- **Real-time Pulse Score**: Dynamic calculation of event popularity.
- **Trend Discovery**: See what's hot right now in the city.
- **Premium UI**: Ultra-clean dark mode designed for modern explorers.
- **Role-based Access**: Specialized views for Admins and Attendees.

### Getting Started

1. **Clone & Install**:
   ```bash
   git clone [repository-url]
   cd Eventpulse
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file with:
   ```env
   DATABASE_URL="mysql://root:@localhost:3306/event_pulse"
   JWT_SECRET="your-secret-key"
   ```

3. **Database Setup**:
   ```bash
   npx prisma db push
   ```

4. **Launch**:
   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000) to start your journey.

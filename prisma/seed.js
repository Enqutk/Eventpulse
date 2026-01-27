const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // ---------------------------------------------------------------------------
  // 1. Admin user
  // ---------------------------------------------------------------------------
  const existingAdmin = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  });

  let adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  let admin;

  if (existingAdmin) {
    admin = existingAdmin;
    console.log('✅ Admin user already exists. Skipping admin creation.');
  } else {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    admin = await prisma.user.create({
      data: {
        name: 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@eventpulse.com',
        password: hashedPassword,
        role: 'ADMIN'
      }
    });

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password:', adminPassword);
    console.log('⚠️  Please change the default password after first login!');
  }

  // ---------------------------------------------------------------------------
  // 2. Additional users (organizers + attendees)
  // ---------------------------------------------------------------------------
  const seedUsers = [
    {
      name: 'Organizer One',
      email: 'organizer1@eventpulse.com',
      role: 'ORGANIZER',
      password: 'password123'
    },
    {
      name: 'Organizer Two',
      email: 'organizer2@eventpulse.com',
      role: 'ORGANIZER',
      password: 'password123'
    },
    {
      name: 'Attendee One',
      email: 'attendee1@eventpulse.com',
      role: 'ATTENDEE',
      password: 'password123'
    },
    {
      name: 'Attendee Two',
      email: 'attendee2@eventpulse.com',
      role: 'ATTENDEE',
      password: 'password123'
    }
  ];

  for (const user of seedUsers) {
    const existing = await prisma.user.findUnique({ where: { email: user.email } });
    if (!existing) {
      const hashed = await bcrypt.hash(user.password, 10);
      await prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          password: hashed,
          role: user.role
        }
      });
      console.log(`👤 Created ${user.role.toLowerCase()} user: ${user.email}`);
    }
  }

  const organizers = await prisma.user.findMany({
    where: { role: 'ORGANIZER' }
  });

  const attendees = await prisma.user.findMany({
    where: { role: 'ATTENDEE' }
  });

  // ---------------------------------------------------------------------------
  // 3. Events
  // ---------------------------------------------------------------------------
  const now = new Date();
  const addDays = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  const eventSeeds = [
    {
      title: 'Addis Ababa Tech Summit',
      description: 'A full‑day technology summit featuring local startups and speakers.',
      category: 'Conference',
      location: 'Addis Ababa, Ethiopia',
      eventDate: addDays(7),
      price: 200
    },
    {
      title: 'Ethio Jazz Night',
      description: 'Live Ethio‑jazz performance with special guests.',
      category: 'Music',
      location: 'Fendika, Addis Ababa',
      eventDate: addDays(3),
      price: 150
    },
    {
      title: 'Startup Pitch Friday',
      description: 'Early‑stage founders pitch their ideas to investors.',
      category: 'Startup',
      location: 'Bole, Addis Ababa',
      eventDate: addDays(14),
      price: 0
    }
  ];

  for (let i = 0; i < eventSeeds.length; i++) {
    const organizer = organizers[i % organizers.length] || admin;
    const existingEvent = await prisma.event.findFirst({
      where: { title: eventSeeds[i].title }
    });

    if (!existingEvent) {
      const created = await prisma.event.create({
        data: {
          organizerId: organizer.id,
          title: eventSeeds[i].title,
          description: eventSeeds[i].description,
          category: eventSeeds[i].category,
          location: eventSeeds[i].location,
          eventDate: eventSeeds[i].eventDate,
          price: eventSeeds[i].price
        }
      });
      console.log(`🎟️  Created event: ${created.title}`);
    }
  }

  const events = await prisma.event.findMany({
    orderBy: { id: 'asc' }
  });

  // ---------------------------------------------------------------------------
  // 4. Simple engagement + ticket orders
  // ---------------------------------------------------------------------------
  for (const event of events) {
    for (const attendee of attendees) {
      // Views
      await prisma.eventView.upsert({
        where: {
          // compound unique not defined; emulate idempotency with synthetic key
          // by combining eventId + userId in a unique check
          id: 0 // placeholder, upsert requires unique; skip if constraint mismatch
        },
        update: {},
        create: {
          eventId: event.id,
          userId: attendee.id
        }
      }).catch(() => {
        // ignore if schema does not support this upsert pattern
      });

      // Likes (only for first attendee)
      if (attendee === attendees[0]) {
        try {
          await prisma.eventLike.create({
            data: {
              eventId: event.id,
              userId: attendee.id
            }
          });
        } catch {
          // ignore duplicate like errors
        }
      }

      // One ticket order per attendee per event
      try {
        await prisma.ticketOrder.create({
          data: {
            userId: attendee.id,
            eventId: event.id,
            ticketType: 'Regular',
            quantity: 1,
            totalPrice: event.price,
            status: 'COMPLETED',
            paymentMethod: 'card'
          }
        });
      } catch {
        // ignore duplicates
      }
    }
  }

  console.log('✅ Seeding completed.');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


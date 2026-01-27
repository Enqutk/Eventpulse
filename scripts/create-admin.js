const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  console.log('🔐 Creating new admin user...\n');

  // Use specific admin credentials
  const adminEmail = 'admin@events.com';
  const adminPassword = 'admin123';
  const adminName = 'Admin';

  // Check if email already exists
  const existing = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  // Hash password
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  let admin;
  if (existing) {
    console.log('⚠️  Admin already exists. Updating password and role...');
    // Update existing user to admin
    admin = await prisma.user.update({
      where: { email: adminEmail },
      data: {
        name: adminName,
        password: hashedPassword,
        role: 'ADMIN'
      }
    });
  } else {
    // Create admin user
    admin = await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN'
      }
    });
  }

  console.log('✅ Admin user created successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Email:    ' + adminEmail);
  console.log('🔑 Password: ' + adminPassword);
  console.log('👤 Name:     ' + adminName);
  console.log('🆔 ID:       ' + admin.id);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('⚠️  Please save these credentials securely!');
}

main()
  .catch((e) => {
    console.error('❌ Error creating admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

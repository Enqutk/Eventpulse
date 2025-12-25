const { execSync } = require('child_process');

console.log('🔄 Resetting Prisma database...\n');

try {
  // Step 1: Force reset database (drops all tables)
  console.log('1️⃣  Dropping database...');
  execSync('npx prisma db push --force-reset --skip-generate', { 
    stdio: 'inherit',
    env: { ...process.env, PRISMA_SKIP_POSTINSTALL_GENERATE: 'true' }
  });

  // Step 2: Push schema again (creates all tables)
  console.log('\n2️⃣  Creating tables...');
  execSync('npx prisma db push --skip-generate', { 
    stdio: 'inherit',
    env: { ...process.env, PRISMA_SKIP_POSTINSTALL_GENERATE: 'true' }
  });

  // Step 3: Generate Prisma Client
  console.log('\n3️⃣  Generating Prisma Client...');
  try {
    execSync('npx prisma generate', { stdio: 'inherit' });
  } catch (error) {
    console.error('\n⚠️  Warning: Prisma generate failed. This usually happens when the server is still running.');
    console.log('💡 Solution: Stop your server (Ctrl+C) and run: npx prisma generate');
    console.log('   Then run: npm run seed');
    throw error;
  }

  // Step 4: Run seed script
  console.log('\n4️⃣  Seeding database (creating admin account)...');
  execSync('node prisma/seed.js', { stdio: 'inherit' });

  console.log('\n✅ Database reset complete!');
  console.log('📝 Admin account created with default credentials.');
  console.log('   Email: admin@eventpulse.com');
  console.log('   Password: admin123');
  console.log('\n⚠️  Remember to change the admin password after first login!');
} catch (error) {
  console.error('\n❌ Error resetting database:', error.message);
  console.log('\n💡 Try running these commands manually:');
  console.log('   npx prisma db push --force-reset');
  console.log('   npx prisma db push');
  console.log('   npm run prisma:generate');
  console.log('   npm run seed');
  process.exit(1);
}


import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Branches
  const nashik = await prisma.branch.upsert({
    where: { name: 'Nashik' },
    update: {},
    create: { name: 'Nashik', address: 'Sinnar, Nashik', isMain: true },
  });

  const pune = await prisma.branch.upsert({
    where: { name: 'Pune' },
    update: {},
    create: { name: 'Pune', address: 'Pune City', isMain: false },
  });

  const passwordHash = await bcrypt.hash('password123', 10);

  // 2. Admin
  await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      name: 'Antia Admin',
      phone: '9999999999',
      passwordHash,
      role: 'ADMIN',
      branchId: nashik.id,
    },
  });

  // 3. Dealer
  await prisma.user.upsert({
    where: { phone: '8888888888' },
    update: {},
    create: {
      name: 'Atharv Dealer',
      phone: '8888888888',
      passwordHash,
      role: 'DEALER',
      branchId: nashik.id,
      dealerProfile: {
        create: {
          businessName: 'Atharv Fabrics',
          specialization: 'FRP Doors',
          ownerName: 'Atharv',
          kycStatus: 'VERIFIED',
        },
      },
    },
  });

  // 4. Installer
  await prisma.user.upsert({
    where: { phone: '7777777777' },
    update: {},
    create: {
      name: 'Rahul Installer',
      phone: '7777777777',
      passwordHash,
      role: 'INSTALLER',
      branchId: nashik.id,
      installerProfile: {
        create: {
          experienceYears: 5,
          skills: ['Doors', 'Windows'],
          serviceAreas: ['Nashik', 'Pune'],
        },
      },
    },
  });

  // 5. Customer
  await prisma.user.upsert({
    where: { phone: '6666666666' },
    update: {},
    create: {
      name: 'Ramesh Patil',
      phone: '6666666666',
      passwordHash,
      role: 'CUSTOMER',
      branchId: nashik.id,
      city: 'Nashik',
    },
  });

  // 6. Category + Product (safe - findFirst then create)
  const doorsCat = await prisma.category.upsert({
    where: { name: 'Doors' },
    update: {},
    create: { name: 'Doors' },
  });

  const existingProduct = await prisma.product.findFirst({
    where: { name: 'FRP Door' },
  });

  if (!existingProduct) {
    await prisma.product.create({
      data: {
        categoryId: doorsCat.id,
        name: 'FRP Door',
        description: 'Premium FRP Door',
        material: 'FRP',
      },
    });
  }

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
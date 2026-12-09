import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Branches
  const nashik = await prisma.branch.create({
    data: { name: 'Nashik', address: 'Sinnar, Nashik', isMain: true },
  });
  const pune = await prisma.branch.create({
    data: { name: 'Pune', address: 'Pune City', isMain: false },
  });

  const passwordHash = await bcrypt.hash('password123', 10);

  // 2. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Antia Admin',
      phone: '9999999999',
      passwordHash,
      role: 'ADMIN',
      branchId: nashik.id,
    },
  });

  // 3. Create Vendors
  const vendorUser = await prisma.user.create({
    data: {
      name: 'Atharv Vendor',
      phone: '8888888888',
      passwordHash,
      role: 'VENDOR',
      branchId: nashik.id,
      vendorProfile: {
        create: { businessName: 'Atharv Fabrics', specialization: 'FRP Doors' },
      },
    },
  });

  // 4. Create Installers
  const installerUser = await prisma.user.create({
    data: {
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

  // 5. Create Customers
  const customerUser = await prisma.user.create({
    data: {
      name: 'Ramesh Patil',
      phone: '6666666666',
      passwordHash,
      role: 'CUSTOMER',
      branchId: nashik.id,
      city: 'Nashik',
    },
  });

  // 6. Create Category & Products
  const doorsCat = await prisma.category.create({
    data: { name: 'Doors' },
  });

  const frpDoor = await prisma.product.create({
    data: {
      categoryId: doorsCat.id,
      name: 'FRP Door',
      description: 'Premium FRP Door',
      material: 'FRP',
    },
  });

  // 7. Create Sample Order
  const order = await prisma.order.create({
    data: {
      orderNo: 'ANT-2026-0001',
      customerId: customerUser.id,
      vendorId: vendorUser.id,
      installerId: installerUser.id,
      branchId: nashik.id,
      totalAmount: 25000,
      expectedDeliveryDate: new Date(),
      items: {
        create: {
          productId: frpDoor.id,
          quantity: 1,
          rate: 25000,
          amount: 25000,
          specs: '3ft x 7ft',
        },
      },
      statusHistory: {
        create: {
          toStatus: 'ORDER_PLACED',
          changedById: admin.id,
          note: 'Deal finalised',
        },
      },
    },
  });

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
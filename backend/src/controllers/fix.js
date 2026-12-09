const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  const photos = await prisma.installationPhoto.findMany();
  for (let p of photos) {
    if (p.url.includes('http://localhost:5000')) {
      let newUrl = p.url.replace('http://localhost:5000', '');
      await prisma.installationPhoto.update({ where: { id: p.id }, data: { url: newUrl } });
    }
  }
  console.log('All photos fixed successfully!');
}
fix();
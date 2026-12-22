import prisma from './prisma.js';

// Sales Manager role aur Lead table. Sirf jodta hai, purana data nahi badalta. Baar baar chalana safe hai.
const STATEMENTS = [
  `ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SALES'`,
  `CREATE TABLE IF NOT EXISTS "Lead" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "city" TEXT,
    "requirement" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "dealerId" TEXT,
    "salesId" TEXT,
    "dealValue" DOUBLE PRECISION,
    "dealerCommission" DOUBLE PRECISION,
    "salesCommission" DOUBLE PRECISION,
    "dealerCommissionPaid" BOOLEAN NOT NULL DEFAULT false,
    "salesCommissionPaid" BOOLEAN NOT NULL DEFAULT false,
    "history" JSONB NOT NULL DEFAULT '[]',
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
  )`,
  `ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "orderId" TEXT`,
];

export default async function ensureSchema() {
  for (const sql of STATEMENTS) await prisma.$executeRawUnsafe(sql);
}

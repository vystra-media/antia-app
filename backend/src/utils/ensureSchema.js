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
  `ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'FRANCHISE'`,
  `ALTER TABLE "Branch" ADD COLUMN IF NOT EXISTS "marginPercent" DOUBLE PRECISION`,
  `ALTER TABLE "Lead" ADD COLUMN IF NOT EXISTS "branchId" TEXT`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "franchisePercent" DOUBLE PRECISION`,
  `ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "franchisePaidAmount" DOUBLE PRECISION NOT NULL DEFAULT 0`,
];

export default async function ensureSchema() {
  for (const sql of STATEMENTS) await prisma.$executeRawUnsafe(sql);
}

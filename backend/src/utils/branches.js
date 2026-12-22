import prisma from './prisma.js';

// marginPercent bhara hai = franchise, khaali hai = Antia ki apni branch
export const branchOfUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { branch: true } });
  return user?.branch || null;
};

export const franchiseIds = async () => (await prisma.branch.findMany({ where: { marginPercent: { not: null } }, select: { id: true } })).map(b => b.id);

export const franchiseOwners = async (branchId) => {
  if (!branchId) return [];
  return prisma.user.findMany({ where: { role: 'FRANCHISE', branchId, isActive: true }, select: { id: true } });
};

// Us branch ke sales: franchise ke apne, baaki sab company ke
export const salesFor = async (branchId) => {
  const franchises = await franchiseIds();
  const where = franchises.includes(branchId)
    ? { branchId }
    : { OR: [{ branchId: null }, { branchId: { notIn: franchises } }] };
  return prisma.user.findMany({ where: { role: 'SALES', isActive: true, ...where }, select: { id: true } });
};

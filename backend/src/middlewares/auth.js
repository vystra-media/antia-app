import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import prisma from '../utils/prisma.js';

dotenv.config();

// 1. Check if user is logged in
export const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer')) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }

  try {
    // Blocked ya deleted user ka purana token kaam na kare
    const user = await prisma.user.findUnique({ where: { id: decoded.id }, select: { isActive: true } });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Your account is not active' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }

  req.user = decoded; // decoded contains { id, role }
  next();
};

// 2. Check for specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role (${req.user.role}) is not allowed to access this resource` 
      });
    }
    next();
  };
};
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user (Customer or Dealer with KYC)
// @route   POST /api/v1/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, phone, password, role, city } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    // Public register se sirf CUSTOMER ya DEALER ban sakta hai
    if (role && !['CUSTOMER', 'DEALER'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const userExists = await prisma.user.findUnique({ where: { phone } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Agar DEALER role hai, toh KYC details save karo
    let dealerProfileData = null;
    if (role === 'DEALER') {
      dealerProfileData = {
        create: {
          businessName: req.body.businessName || 'N/A',
          ownerName: req.body.ownerName || name,
          specialization: req.body.specialization || null,
          workshopAddress: req.body.workshopAddress || null,
          gstNumber: req.body.gstNumber || null,
          panNumber: req.body.panNumber || null,
          aadhaarNumber: req.body.aadhaarNumber || null,
          aadhaarFrontUrl: req.body.aadhaarFrontUrl || null,
          aadhaarBackUrl: req.body.aadhaarBackUrl || null,
          panCardUrl: req.body.panCardUrl || null,
          gstCertificateUrl: req.body.gstCertificateUrl || null,
          shopPhotoUrl: req.body.shopPhotoUrl || null,
          kycStatus: 'PENDING', // Admin approve karega
        }
      };
    }

    const user = await prisma.user.create({
      data: {
        name,
        phone,
        passwordHash,
        role: role || 'CUSTOMER',
        city,
        ...(dealerProfileData ? { dealerProfile: dealerProfileData } : {})
      },
    });

    if (user.role === 'DEALER') {
      const admins = await prisma.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } });
      for (const admin of admins) {
        await createNotification(admin.id, 'New Dealer Registration', `${user.name} is waiting for KYC approval`, 'DEALER_KYC', { userId: user.id });
      }
    }

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        token: generateToken(user.id, user.role),
      },
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/v1/auth/login
export const loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await prisma.user.findUnique({ 
      where: { phone },
      include: { dealerProfile: true } // KYC status check karne ke liye
    });

    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      
      if (!user.isActive) {
        return res.status(403).json({ message: 'Your account is blocked. Please contact Admin.' });
      }

      // Dealer ka KYC check karo
      if (user.role === 'DEALER' && user.dealerProfile?.kycStatus === 'PENDING') {
        return res.status(403).json({ 
          message: 'Your KYC is pending. Please wait for Admin approval.',
          kycStatus: 'PENDING'
        });
      }

      if (user.role === 'DEALER' && user.dealerProfile?.kycStatus === 'REJECTED') {
        return res.status(403).json({ 
          message: `Your KYC was rejected: ${user.dealerProfile.kycRejectionReason || 'Contact Admin'}`,
          kycStatus: 'REJECTED'
        });
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() }
      });

      res.json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          token: generateToken(user.id, user.role),
        },
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma.js';

// @desc    Create a new user (Admin only)
export const createUser = async (req, res) => {
  try {
    const { name, phone, email, password, role, branchId, address, city } = req.body;

    const userExists = await prisma.user.findUnique({ where: { phone } });
    if (userExists) {
      return res.status(400).json({ message: 'User with this phone already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let userData = {
      name, phone, email, passwordHash, role, branchId, address, city,
    };

    // Agar role DEALER hai, toh dealerProfile bhi banao
    if (role === 'DEALER') {
      userData.dealerProfile = {
        create: {
          businessName: req.body.businessName || 'N/A',
          ownerName: req.body.ownerName || name,
          specialization: req.body.specialization || null,
          workshopAddress: req.body.workshopAddress || null,
          gstNumber: req.body.gstNumber || null,
          panNumber: req.body.panNumber || null,
          aadhaarNumber: req.body.aadhaarNumber || null,
          kycStatus: 'VERIFIED', // Admin ne banaya toh verified
        }
      };
    }

    // Agar role INSTALLER hai
    if (role === 'INSTALLER') {
      userData.installerProfile = {
        create: {
          experienceYears: req.body.experienceYears || 0,
          skills: req.body.skills || [],
          serviceAreas: req.body.serviceAreas || [],
        }
      };
    }

    const user = await prisma.user.create({ data: userData });

    res.status(201).json({
      success: true,
      data: {
        id: user.id, name: user.name, phone: user.phone, role: user.role,
      },
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// @desc    Get all users (with filters)
export const getUsers = async (req, res) => {
  try {
    const { role, branchId } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (branchId) filter.branchId = branchId;

    const users = await prisma.user.findMany({
      where: filter,
      select: {
        id: true, name: true, phone: true, email: true,
        role: true, city: true, isActive: true, createdAt: true,
        dealerProfile: true,
        installerProfile: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// NAYA: Admin Dealer KYC Approve/Reject karega
export const updateDealerKyc = async (req, res) => {
  try {
    const { id } = req.params; // userId
    const { kycStatus, kycRejectionReason } = req.body;

    const dealer = await prisma.dealerProfile.update({
      where: { userId: id },
      data: { 
        kycStatus, 
        kycRejectionReason: kycStatus === 'REJECTED' ? kycRejectionReason : null 
      }
    });

    res.status(200).json({ success: true, data: dealer });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
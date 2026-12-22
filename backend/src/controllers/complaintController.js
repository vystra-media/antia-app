import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js'; // Notification import kiya

// Helper to generate Complaint Number (CMP-2026-0001)
const generateComplaintNo = async () => {
  const year = new Date().getFullYear();
  const count = await prisma.complaint.count();
  const nextNumber = (count + 1).toString().padStart(4, '0');
  return `CMP-${year}-${nextNumber}`;
};

// @desc    Create a complaint
// @route   POST /api/v1/complaints
// @access  Private/Customer
export const createComplaint = async (req, res) => {
  try {
    const { orderId, category, subject, description, priority } = req.body;
    const complaintNo = await generateComplaintNo();
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const branchId = user.branchId || (await prisma.branch.findFirst())?.id;
    if (!branchId) return res.status(400).json({ message: 'No branch found' });

    const complaint = await prisma.complaint.create({
      data: {
        complaintNo,
        customerId: req.user.id,
        orderId: orderId || null,
        branchId,
        category,
        subject,
        description,
        priority: priority || 'MEDIUM',
      }
    });

    res.status(201).json({ success: true, data: complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my complaints
// @route   GET /api/v1/complaints/my-complaints
// @access  Private/Customer
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { customerId: req.user.id },
      include: { order: { select: { orderNo: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all complaints (Admin)
// @route   GET /api/v1/complaints
// @access  Private/Admin
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      include: {
        customer: { select: { name: true, phone: true } },
        order: { select: { orderNo: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status (Admin)
// @route   PATCH /api/v1/complaints/:id/status
// @access  Private/Admin
export const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNote } = req.body;

    const complaint = await prisma.complaint.update({
      where: { id },
      data: {
        status,
        resolutionNote,
        resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? new Date() : null
      }
    });

    // Customer ko notification bhejo ki complaint update hui hai
    await createNotification(
      complaint.customerId,
      'Complaint Update',
      `Your complaint ${complaint.complaintNo} is now ${status}`,
      'COMPLAINT_STATUS',
      { complaintId: complaint.id }
    );

    res.status(200).json({ success: true, data: complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
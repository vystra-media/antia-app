import prisma from '../utils/prisma.js';
import { createNotification } from './notificationController.js';
import { branchOfUser, franchiseIds, franchiseOwners, salesFor } from '../utils/branches.js';

const STATUSES = ['NEW', 'CONTACTED', 'QUOTED', 'WON', 'LOST'];
const CLOSED = ['WON', 'LOST'];

const usersByRole = (role) => prisma.user.findMany({ where: { role, isActive: true }, select: { id: true } });
const notify = async (ids, title, body, leadId) => {
  for (const id of new Set(ids.filter(Boolean))) await createNotification(id, title, body, 'LEAD', { leadId });
};

// Dealer aur Sales ko sirf apna commission dikhta hai
const present = (lead, role, names) => {
  const data = { ...lead, dealer: names[lead.dealerId] || null, sales: names[lead.salesId] || null };
  if (role === 'DEALER') { delete data.salesCommission; delete data.salesCommissionPaid; }
  if (role === 'SALES') { delete data.dealerCommission; delete data.dealerCommissionPaid; }
  return data;
};

// Admin: sab. Franchise: apni branch. Sales: apni + bina sales wali (apni side ki). Dealer: sirf apni.
const visibleTo = async (user) => {
  if (user.role === 'DEALER') return { dealerId: user.id };
  if (user.role === 'ADMIN') return {};
  const branch = await branchOfUser(user.id);
  if (user.role === 'FRANCHISE') return { branchId: branch?.id || 'none' };
  const unassigned = branch?.marginPercent != null
    ? { salesId: null, branchId: branch.id }
    : { salesId: null, OR: [{ branchId: null }, { branchId: { notIn: await franchiseIds() } }] };
  return { OR: [{ salesId: user.id }, unassigned] };
};

export const getLeads = async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({ where: await visibleTo(req.user), orderBy: { createdAt: 'desc' } });
    const ids = [...new Set(leads.flatMap(l => [l.dealerId, l.salesId]).filter(Boolean))];
    const users = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, phone: true } });
    const names = Object.fromEntries(users.map(u => [u.id, u]));
    const orders = await prisma.order.findMany({
      where: { id: { in: leads.map(l => l.orderId).filter(Boolean) } },
      select: {
        id: true, orderNo: true, status: true, expectedDeliveryDate: true, installationCompleted: true,
        statusHistory: { select: { toStatus: true, createdAt: true }, orderBy: { createdAt: 'asc' } }
      }
    });
    const byId = Object.fromEntries(orders.map(o => [o.id, o]));
    const branchNames = Object.fromEntries((await prisma.branch.findMany({ select: { id: true, name: true } })).map(b => [b.id, b.name]));
    res.status(200).json({ success: true, data: leads.map(l => ({ ...present(l, req.user.role, names), order: byId[l.orderId] || null, branch: branchNames[l.branchId] || null })) });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const createLead = async (req, res) => {
  try {
    const customerName = String(req.body.customerName || '').trim();
    const customerPhone = String(req.body.customerPhone || '').replace(/\D/g, '').slice(-10);
    const requirement = String(req.body.requirement || '').trim().slice(0, 1000);
    if (!customerName || !requirement) return res.status(400).json({ message: 'Customer name and requirement are required' });
    if (customerPhone.length !== 10) return res.status(400).json({ message: 'Enter a 10 digit mobile number' });

    // Ek hi customer do dealer register na kar sakein (commission ka jhagda)
    const open = await prisma.lead.findFirst({ where: { customerPhone, status: { notIn: CLOSED } } });
    if (open) return res.status(409).json({ message: 'This customer is already registered as an open lead' });

    const { role, id } = req.user;
    let branchId = (await branchOfUser(id))?.id || null;
    if (role === 'ADMIN') branchId = req.body.branchId || null;
    if (role === 'FRANCHISE' && !branchId) return res.status(400).json({ message: 'Your account has no franchise. Contact Admin.' });
    let salesId = role === 'SALES' ? id : null;
    if (!salesId) {
      const sales = await salesFor(branchId);
      if (sales.length === 1) salesId = sales[0].id; // ek hi sales manager ho to apne aap assign
    }
    const me = await prisma.user.findUnique({ where: { id }, select: { name: true } });
    const lead = await prisma.lead.create({
      data: {
        customerName, customerPhone, requirement, salesId, branchId,
        city: String(req.body.city || '').trim() || null,
        dealerId: role === 'DEALER' ? id : null,
        history: [{ at: new Date().toISOString(), by: me?.name, text: 'Lead added' }]
      }
    });

    const admins = await usersByRole('ADMIN');
    const salesToTell = salesId ? [{ id: salesId }] : await salesFor(branchId);
    await notify([...admins, ...salesToTell, ...(await franchiseOwners(branchId))].map(u => u.id).filter(userId => userId !== id), 'New Lead', `${customerName}: ${requirement.slice(0, 80)}`, lead.id);
    res.status(201).json({ success: true, data: { id: lead.id } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const updateLead = async (req, res) => {
  try {
    const { role, id } = req.user;
    const lead = await prisma.lead.findFirst({ where: { id: req.params.id, ...(await visibleTo(req.user)) } });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    if (role !== 'ADMIN' && CLOSED.includes(lead.status)) return res.status(400).json({ message: 'This deal is closed. Ask Admin to reopen it.' });

    const data = {};
    const log = [];
    const note = String(req.body.note || '').trim().slice(0, 500);
    const status = req.body.status || lead.status;
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    if (lead.orderId && status !== 'WON') return res.status(400).json({ message: 'An order is already created for this deal. Delete that order first.' });

    const money = (value) => {
      if (value === '' || value === null) return null;
      const number = Number(value);
      if (!Number.isFinite(number) || number < 0) throw Object.assign(new Error('Enter a valid amount'), { status: 400 });
      return number;
    };

    if (req.body.dealValue !== undefined) data.dealValue = money(req.body.dealValue);
    if (status !== lead.status) {
      if (status === 'WON' && !(data.dealValue ?? lead.dealValue)) return res.status(400).json({ message: 'Enter the deal amount to close the deal' });
      data.status = status;
      data.closedAt = CLOSED.includes(status) ? new Date() : null;
      log.push(`Status: ${status}`);
    }
    if (role === 'SALES' && !lead.salesId) data.salesId = id;

    let commissionChanged = false;
    if (role === 'ADMIN') {
      if (req.body.branchId !== undefined && (req.body.branchId || null) !== lead.branchId) {
        if (lead.orderId) return res.status(400).json({ message: 'Order is already created, branch cannot be changed' });
        if (req.body.branchId && !(await prisma.branch.findUnique({ where: { id: req.body.branchId } }))) return res.status(400).json({ message: 'Branch not found' });
        data.branchId = req.body.branchId || null;
        // Doosri side ka sales manager hata do
        if (lead.salesId && !(await salesFor(data.branchId)).some(u => u.id === lead.salesId)) data.salesId = null;
      }
      if (req.body.salesId !== undefined) {
        const branchId = data.branchId !== undefined ? data.branchId : lead.branchId;
        if (req.body.salesId && !(await salesFor(branchId)).some(u => u.id === req.body.salesId)) {
          return res.status(400).json({ message: 'This sales manager does not belong to this branch' });
        }
        data.salesId = req.body.salesId || null;
      }
      for (const field of ['dealerCommission', 'salesCommission']) {
        if (req.body[field] !== undefined) {
          data[field] = money(req.body[field]);
          if (data[field] !== lead[field]) commissionChanged = true;
        }
        if (req.body[`${field}Paid`] !== undefined) data[`${field}Paid`] = Boolean(req.body[`${field}Paid`]);
      }
      if (commissionChanged && status !== 'WON') return res.status(400).json({ message: 'Commission can be added only after the deal is Won' });
      // Deal wapas khuli to commission hata do
      if (status !== 'WON' && lead.status === 'WON') Object.assign(data, { dealerCommission: null, salesCommission: null, dealerCommissionPaid: false, salesCommissionPaid: false });
    }

    if (note) log.push(note);
    if (log.length) {
      const me = await prisma.user.findUnique({ where: { id }, select: { name: true } });
      const at = new Date().toISOString();
      data.history = [...(Array.isArray(lead.history) ? lead.history : []), ...log.map(text => ({ at, by: me?.name, text }))];
    }

    const updated = await prisma.lead.update({ where: { id: lead.id }, data });

    if (data.status) {
      const admins = await usersByRole('ADMIN');
      await notify([lead.dealerId, updated.salesId, ...admins.map(u => u.id), ...(await franchiseOwners(updated.branchId)).map(u => u.id)].filter(x => x !== id), `Lead ${data.status}`, `${lead.customerName} is now ${data.status}`, lead.id);
    }
    if (commissionChanged) {
      await notify([updated.dealerCommission ? lead.dealerId : null, updated.salesCommission ? updated.salesId : null], 'Commission Updated', `Commission updated for ${lead.customerName}`, lead.id);
    }
    if (data.salesId && data.salesId !== lead.salesId && data.salesId !== id) {
      await notify([data.salesId], 'Lead Assigned', `${lead.customerName} has been assigned to you`, lead.id);
    }
    res.status(200).json({ success: true });
  } catch (error) { res.status(error.status || 500).json({ message: error.message }); }
};

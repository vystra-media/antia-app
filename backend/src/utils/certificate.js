// Temporary warranty certificate order history mein save hota hai (database change ki zarurat nahi)
export const CERT_PREFIX = 'CERTIFICATE:';

export const withCertificate = (order) => {
  const history = order.statusHistory || [];
  const entry = history.filter(h => h.note?.startsWith(CERT_PREFIX)).pop();
  return {
    ...order,
    certificate: entry ? { ...JSON.parse(entry.note.slice(CERT_PREFIX.length)), issuedAt: entry.createdAt } : null,
    statusHistory: history.filter(h => !h.note?.startsWith(CERT_PREFIX)).map(h => ({ toStatus: h.toStatus, createdAt: h.createdAt })),
  };
};

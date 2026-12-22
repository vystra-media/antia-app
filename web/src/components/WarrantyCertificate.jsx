import { createPortal } from 'react-dom';
import { X, Printer } from 'lucide-react';

const date = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function WarrantyCertificate({ order, onClose }) {
  const cert = order.certificate;
  const installed = order.completedAt || cert.issuedAt;
  const validTill = new Date(installed);
  validTill.setMonth(validTill.getMonth() + cert.months);

  const rows = [
    ['Certificate No.', `TMP-${order.orderNo}`],
    ['Customer', order.customer?.name],
    ['Phone', order.customer?.phone],
    ['Order No.', order.orderNo],
    ['Product', order.items?.map(i => `${i.product?.name} × ${i.quantity}`).join(', ')],
    ['Installation date', date(installed)],
    ['Warranty period', `${cert.months} months (till ${date(validTill)})`],
    ['Issued on', date(cert.issuedAt)],
  ];

  return createPortal(
    <div className="print-overlay fixed inset-0 z-[60] bg-black/70 overflow-y-auto p-3 md:p-8">
      <div className="max-w-xl mx-auto">
        <div className="no-print flex justify-between mb-3">
          <button onClick={() => window.print()} className="bg-brand text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"><Printer size={18} /> Print / Save PDF</button>
          <button onClick={onClose} aria-label="Close" className="bg-white rounded-lg p-2"><X size={22} /></button>
        </div>
        <div className="bg-white border-4 border-double border-brand rounded-xl p-6 md:p-10">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-brand">Antia Interior Studios</h1>
            <p className="font-bold text-navy mt-1">TEMPORARY WARRANTY CERTIFICATE</p>
          </div>
          <dl className="space-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9rem_1fr] gap-2 border-b border-gray-100 pb-2">
                <dt className="text-gray-500">{label}</dt>
                <dd className="font-semibold text-navy break-words">{value || '-'}</dd>
              </div>
            ))}
          </dl>
          {cert.terms && <p className="mt-5 text-sm text-gray-700 whitespace-pre-wrap">{cert.terms}</p>}
          <p className="mt-6 text-xs text-gray-500 text-center">This is a temporary certificate. The final guarantee card will be issued by Antia Interior Studios.</p>
        </div>
      </div>
    </div>,
    document.body
  );
}

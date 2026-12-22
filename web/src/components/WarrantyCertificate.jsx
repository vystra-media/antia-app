import { useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AuthContext } from '../context/AuthContext';
import { X, Printer, Download, Share2, MessageCircle } from 'lucide-react';

const date = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function WarrantyCertificate({ order, onClose }) {
  const { user } = useContext(AuthContext);
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);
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

  const fileName = `Warranty-${order.orderNo}.pdf`;

  // Screen wale card ki PDF banata hai (Hindi terms bhi sahi aate hain)
  const makePdf = async () => {
    const [{ toJpeg }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')]);
    const card = cardRef.current;
    const image = await toJpeg(card, { pixelRatio: 2, quality: 0.92, backgroundColor: '#ffffff' });
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const scale = Math.min(190 / card.offsetWidth, 277 / card.offsetHeight);
    const width = card.offsetWidth * scale;
    pdf.addImage(image, 'JPEG', (210 - width) / 2, 10, width, card.offsetHeight * scale);
    return pdf;
  };

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      if (error.name !== 'AbortError') alert('Could not create the PDF. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const download = () => run(async () => (await makePdf()).save(fileName));

  // Phone par WhatsApp, Email wagairah mein PDF seedha bhej sakte hain
  const share = () => run(async () => {
    const pdf = await makePdf();
    const file = new File([pdf.output('blob')], fileName, { type: 'application/pdf' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: fileName });
    } else {
      pdf.save(fileName);
      alert('PDF downloaded. Please attach it in WhatsApp or email.');
    }
  });

  const digits = (order.customer?.phone || '').replace(/\D/g, '');
  const message = `Hello ${order.customer?.name || ''}, your temporary warranty certificate for order ${order.orderNo} is ready. Open it here: ${window.location.origin}/login`;
  const whatsappUrl = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(message)}`;

  const button = 'px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50';

  return createPortal(
    <div className="print-overlay fixed inset-0 z-[60] bg-black/70 overflow-y-auto p-3 md:p-8">
      <div className="max-w-xl mx-auto">
        <div className="no-print flex justify-end mb-3">
          <button onClick={onClose} aria-label="Close" className="bg-white rounded-lg p-2"><X size={22} /></button>
        </div>
        <div className="no-print grid grid-cols-2 gap-2 mb-3">
          <button onClick={download} disabled={busy} className={`${button} bg-brand text-white`}><Download size={18} /> {busy ? 'Please wait...' : 'Download PDF'}</button>
          <button onClick={share} disabled={busy} className={`${button} bg-white text-brand`}><Share2 size={18} /> Send / Share</button>
          {user?.role === 'ADMIN' && digits && (
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className={`${button} bg-green-600 text-white`}><MessageCircle size={18} /> WhatsApp customer</a>
          )}
          <button onClick={() => window.print()} className={`${button} bg-white text-navy`}><Printer size={18} /> Print</button>
        </div>
        <div ref={cardRef} className="bg-white border-4 border-double border-brand rounded-xl p-6 md:p-10">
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

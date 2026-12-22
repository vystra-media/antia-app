import { useState, useEffect } from 'react';

// Upar loading line, server slow ho to message, aur save hone par "Saved"
export default function RequestStatus() {
  const [{ busy, slow, toast }, setState] = useState({ busy: false, slow: false, toast: '' });

  useEffect(() => {
    let slowTimer, toastTimer;
    const onBusy = (e) => {
      const { saving, total } = e.detail;
      setState(s => ({ ...s, busy: saving > 0, slow: total > 0 && s.slow }));
      if (total === 0) { clearTimeout(slowTimer); slowTimer = null; }
      else if (!slowTimer) slowTimer = setTimeout(() => setState(s => ({ ...s, slow: true })), 4000);
    };
    const onDone = (e) => {
      setState(s => ({ ...s, toast: e.detail }));
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => setState(s => ({ ...s, toast: '' })), 2500);
    };
    window.addEventListener('api-busy', onBusy);
    window.addEventListener('api-done', onDone);
    return () => {
      window.removeEventListener('api-busy', onBusy);
      window.removeEventListener('api-done', onDone);
      clearTimeout(slowTimer);
      clearTimeout(toastTimer);
    };
  }, []);

  return (
    <div className="no-print" role="status">
      {busy && <div className="loading-bar" />}
      {(slow || toast) && (
        <div className="fixed bottom-24 md:bottom-4 left-1/2 -translate-x-1/2 z-[100] bg-navy text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap">
          {slow ? 'Please wait, server is starting…' : `✓ ${toast}`}
        </div>
      )}
    </div>
  );
}

import { Loader2 } from 'lucide-react';

export default function Loader({ text = 'Loading...' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
      <Loader2 size={36} className="animate-spin text-brand" />
      <p className="text-sm font-semibold">{text}</p>
    </div>
  );
}

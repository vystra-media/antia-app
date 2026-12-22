import { Check, Clock, Package, Truck, Wrench } from 'lucide-react';

export const STAGES = [
  { key: 'ORDER_PLACED', label: 'Order Placed', icon: Clock, hint: 'We have received your order.' },
  { key: 'PRODUCTION', label: 'Production', icon: Package, hint: 'Your product is being made.' },
  { key: 'DISPATCHED', label: 'Dispatched', icon: Truck, hint: 'Your order is on the way.' },
  { key: 'INSTALLATION', label: 'Installation', icon: Wrench, hint: 'Installation stage reached.' },
];

export default function OrderTracker({ order, vertical = false }) {
  const current = STAGES.findIndex(s => s.key === order.status);
  const stageDate = (key) => {
    const entry = order.statusHistory?.filter(h => h.toStatus === key).pop();
    return entry ? new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;
  };

  // Mobile: upar se neeche. Desktop: left se right.
  return (
            <ol className={`flex flex-col ${vertical ? '' : 'md:flex-row'}`}>
              {STAGES.map((stage, index) => {
                const reached = index <= current;
                const isCurrent = index === current;
                const Icon = index < current ? Check : stage.icon;
                const last = index === STAGES.length - 1;
                return (
                  <li key={stage.key} aria-current={isCurrent ? 'step' : undefined} className={`relative flex gap-4 pb-7 last:pb-0 ${vertical ? '' : 'md:flex-1 md:flex-col md:items-center md:gap-2 md:pb-0'}`}>
                    {!last && (
                      <span className={`absolute left-[21px] top-11 bottom-0 w-0.5 ${vertical ? '' : 'md:left-1/2 md:top-[21px] md:bottom-auto md:w-full md:h-0.5'} ${index < current ? 'bg-brand' : 'bg-gray-200'}`} />
                    )}
                    <span className={`relative z-10 shrink-0 w-11 h-11 rounded-full flex items-center justify-center border-2 ${reached ? 'bg-brand border-brand text-white' : 'bg-white border-gray-300 text-gray-400'} ${isCurrent ? 'ring-4 ring-brand/20' : ''}`}>
                      <Icon size={20} />
                    </span>
                    <span className={vertical ? '' : 'md:text-center'}>
                      <span className={`block text-sm font-bold ${isCurrent ? 'text-brand' : reached ? 'text-navy' : 'text-gray-400'}`}>{stage.label}</span>
                      <span className="block text-xs text-gray-500">{reached ? stageDate(stage.key) : 'Pending'}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
  );
}

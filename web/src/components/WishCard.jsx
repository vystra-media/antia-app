import { FESTIVALS } from '../utils/festivals';

export default function WishCard({ templateKey, title, message, small }) {
  const theme = FESTIVALS.find(f => f.key === templateKey) || { icons: ['🎉', '✨', '🌟'], colors: ['#910008', '#f59e0b'] };
  const [a, b, c] = theme.icons;
  return (
    <div
      className={`relative overflow-hidden rounded-2xl text-white text-center flex flex-col items-center justify-center ${small ? 'p-4 min-h-36' : 'p-6 md:p-8 min-h-64'}`}
      style={{ background: `radial-gradient(circle at 50% -20%, rgba(255,255,255,.35), transparent 60%), linear-gradient(135deg, ${theme.colors[0]}, ${theme.colors[1]})` }}
    >
      <div aria-hidden="true" className={`pointer-events-none ${small ? 'text-2xl' : 'text-4xl'}`}>
        <span className="absolute top-3 left-3 opacity-80">{b}</span>
        <span className="absolute top-3 right-3 opacity-80">{c}</span>
        <span className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full border-4 border-dotted border-white/30" />
        <span className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full border-4 border-dotted border-white/30" />
      </div>
      <div aria-hidden="true" className={small ? 'text-3xl' : 'text-6xl'}>{a}</div>
      <h3 className={`font-bold mt-2 drop-shadow ${small ? 'text-base' : 'text-2xl md:text-3xl'}`}>{title}</h3>
      {!small && message && <p className="mt-2 max-w-md text-sm md:text-base text-white/95">{message}</p>}
      {!small && <p className="mt-4 text-xs font-semibold tracking-wide text-white/80">— Antia Interior Studios</p>}
    </div>
  );
}

export interface FloatingBadge {
  id: number;
  text: string;
  tone: 'positive' | 'negative' | 'gold';
}

export function FloatingScore({ badge }: { badge: FloatingBadge | null }) {
  if (!badge) return null;

  const colorClass =
    badge.tone === 'positive'
      ? 'text-[#34D399]'
      : badge.tone === 'gold'
        ? 'text-[#F5C451]'
        : 'text-[#FB7185]';

  return (
    <div
      key={badge.id}
      aria-hidden="true"
      className={`animate-float-score pointer-events-none fixed left-1/2 top-24 z-50 whitespace-nowrap font-mono-num text-xl font-bold drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] ${colorClass}`}
    >
      {badge.text}
    </div>
  );
}

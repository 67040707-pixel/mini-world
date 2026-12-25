import { BookOpen, RefreshCw } from 'lucide-react';
import type { SceneIllustration, SvgShape } from '../types';

interface WordIllustrationProps {
  word: string;
  illustration: SceneIllustration | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function renderShape(shape: SvgShape, index: number) {
  switch (shape.kind) {
    case 'rect':
      return (
        <rect
          key={index}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx}
          fill={shape.fill ?? 'none'}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          opacity={shape.opacity}
          transform={shape.transform}
        />
      );
    case 'circle':
      return (
        <circle
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
          fill={shape.fill ?? 'none'}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          opacity={shape.opacity}
        />
      );
    case 'ellipse':
      return (
        <ellipse
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          fill={shape.fill ?? 'none'}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          opacity={shape.opacity}
          transform={shape.transform}
        />
      );
    case 'line':
      return (
        <line
          key={index}
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth ?? 2}
          strokeLinecap={shape.strokeLinecap ?? 'round'}
          opacity={shape.opacity}
        />
      );
    case 'path':
      return (
        <path
          key={index}
          d={shape.d}
          fill={shape.fill ?? 'none'}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          strokeLinecap={shape.strokeLinecap ?? 'round'}
          strokeLinejoin={shape.strokeLinejoin ?? 'round'}
          opacity={shape.opacity}
        />
      );
    case 'polygon':
      return (
        <polygon
          key={index}
          points={shape.points}
          fill={shape.fill ?? 'none'}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          opacity={shape.opacity}
        />
      );
  }
}

export function WordIllustration({
  word,
  illustration,
  loading,
  error,
  onRetry,
}: WordIllustrationProps) {
  if (loading) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-[#2F3870] bg-[#0E1330] p-4 text-center">
        <div className="mb-2 h-6 w-6 animate-spin rounded-full border-2 border-[#F5C451]/25 border-t-[#F5C451]" />
        <p className="text-xs text-[#B2B5D6]">กำลังวาดภาพประกอบคำว่า "{word}"...</p>
      </div>
    );
  }

  if (illustration && illustration.shapes.length > 0) {
    return (
      <figure className="animate-realm-enter overflow-hidden rounded-xl border border-[#3B4689] bg-[#0E1330]">
        <div
          className="flex aspect-[4/3] w-full items-center justify-center p-2"
          style={{ backgroundColor: illustration.background || '#F3F1EC' }}
        >
          <svg
            viewBox="0 0 240 180"
            className="h-full w-full"
            role="img"
            aria-label={`Illustration for ${word}: ${illustration.caption}`}
          >
            {illustration.shapes.map((shape, index) => renderShape(shape, index))}
          </svg>
        </div>
        <figcaption className="border-t border-[#2F3870] bg-[#141A3B] px-3 py-2 text-center text-xs text-[#B2B5D6]">
          {illustration.caption}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl border border-[#2F3870] bg-gradient-to-br from-[#1B224D] to-[#261A4C] p-4 text-center">
      <BookOpen className="mb-2 h-7 w-7 text-[#F5C451]/80" strokeWidth={1.5} />
      <p className="font-display text-lg font-semibold text-[#F1F0FA]">{word}</p>
      {error && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#3B4689] bg-[#141A3B] px-2.5 py-1 text-xs text-[#FDE68A] hover:bg-[#1C2452]"
        >
          <RefreshCw className="h-3 w-3" />
          Retry
        </button>
      )}
    </div>
  );
}

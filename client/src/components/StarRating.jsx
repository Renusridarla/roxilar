import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({
  value = 0,
  onSelect,
  interactive = false,
  disabled = false,
  size = 'md',
}) {
  const [hovered, setHovered] = useState(0);

  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  const activeValue = interactive && hovered > 0 ? hovered : value;

  return (
    <div
      className="inline-flex items-center gap-1"
      onMouseLeave={() => interactive && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(activeValue);
        if (!interactive) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onSelect && onSelect(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            className={`rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <Star
              className={`${iconSize} transition-colors ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300 hover:text-amber-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

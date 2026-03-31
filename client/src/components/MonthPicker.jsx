import { format, addMonths, subMonths, startOfMonth } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function MonthPicker({ month, onChange }) {
  const today = startOfMonth(new Date());
  const isCurrentOrFuture = month >= today;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(subMonths(month, 1))}
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <ChevronLeft size={18} />
      </button>

      <h2 className="text-lg font-bold text-gray-800 min-w-[160px] text-center">
        {format(month, 'MMMM yyyy')}
      </h2>

      <button
        onClick={() => onChange(addMonths(month, 1))}
        disabled={isCurrentOrFuture}
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-default"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

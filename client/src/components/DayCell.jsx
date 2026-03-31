import { format, isToday, isFuture } from 'date-fns';
import { useDevMode } from '../context/DevModeContext';
import api from '../api/client';

const CHIP_COLOURS = [
  'bg-blue-500', 'bg-purple-500', 'bg-green-500',
  'bg-orange-500', 'bg-pink-500', 'bg-teal-500', 'bg-yellow-500',
];

function chipColour(subject) {
  let hash = 0;
  for (const ch of subject) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff;
  return CHIP_COLOURS[Math.abs(hash) % CHIP_COLOURS.length];
}

export default function DayCell({ date, classes = [], isSelected, onSelect, onDeleted }) {
  const future = isFuture(date) && !isToday(date);
  const today = isToday(date);
  const dayNum = format(date, 'd');
  const { devMode } = useDevMode();

  async function quickDelete(e, cls) {
    e.stopPropagation(); // don't select the day
    try {
      await api.delete(`/classes/${cls.id}`);
      onDeleted?.(cls.id);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div
      onClick={future ? undefined : () => onSelect(date)}
      className={`
        min-h-[80px] p-1.5 rounded-lg border transition-all select-none
        ${future ? 'opacity-35 cursor-default' : 'cursor-pointer hover:bg-blue-50'}
        ${isSelected ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-400' : 'border-gray-100'}
        ${today ? 'border-blue-300' : ''}
        ${devMode && !future ? 'border-orange-200' : ''}
      `}
    >
      {/* Day number */}
      <div className={`
        text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1
        ${today ? 'bg-blue-600 text-white' : 'text-gray-700'}
      `}>
        {dayNum}
      </div>

      {/* Class chips */}
      <div className="space-y-0.5">
        {classes.slice(0, 3).map((cls) => (
          <div
            key={cls.id}
            className={`text-white text-[10px] font-medium px-1.5 py-0.5 rounded flex items-center justify-between gap-1 ${chipColour(cls.subject)}`}
          >
            <span className="truncate">{cls.subject}</span>
            {devMode && !future && (
              <button
                onClick={(e) => quickDelete(e, cls)}
                className="shrink-0 text-white/80 hover:text-white hover:bg-black/20 rounded px-0.5 leading-none font-bold"
                title="Quick delete"
              >
                ×
              </button>
            )}
          </div>
        ))}
        {classes.length > 3 && (
          <div className="text-[10px] text-gray-400 pl-1">+{classes.length - 3} more</div>
        )}
      </div>
    </div>
  );
}

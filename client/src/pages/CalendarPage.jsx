import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth } from 'date-fns';
import { Plus, X, CalendarDays } from 'lucide-react';
import api from '../api/client';
import CalendarGrid from '../components/CalendarGrid';
import MonthPicker from '../components/MonthPicker';
import ClassCard from '../components/ClassCard';

export default function CalendarPage() {
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [classMap, setClassMap] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const m = format(month, 'yyyy-MM');
      const data = await api.get(`/classes?month=${m}`);
      setClassMap(data.grouped || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => { fetchClasses(); }, [fetchClasses]);

  const selectedKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null;
  const selectedClasses = selectedKey ? (classMap[selectedKey] || []) : [];

  function handleDeleted(id) {
    setClassMap((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        next[key] = next[key].filter((c) => c.id !== id);
        if (!next[key].length) delete next[key];
      }
      return next;
    });
  }

  const totalThisMonth = Object.values(classMap).reduce((s, arr) => s + arr.length, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header row */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <MonthPicker month={month} onChange={(m) => { setMonth(m); setSelectedDate(null); }} />
          {!loading && (
            <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              {totalThisMonth} {totalThisMonth === 1 ? 'class' : 'classes'} this month
            </span>
          )}
          {loading && <span className="text-sm text-gray-400">Loading…</span>}
        </div>

        <button
          onClick={() => navigate('/log')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} />
          Log a Class
        </button>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-6 items-start">
        {/* Calendar */}
        <div className="flex-1 min-w-0 card p-4">
          <CalendarGrid
            month={month}
            classMap={classMap}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onDeleted={handleDeleted}
          />
        </div>

        {/* Day detail panel */}
        <div className="w-72 shrink-0">
          {selectedDate ? (
            <div className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Selected Day</p>
                  <h3 className="font-bold text-gray-800">
                    {format(selectedDate, 'EEEE, MMM d')}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => navigate(`/log?date=${format(selectedDate, 'yyyy-MM-dd')}`)}
                    className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                    title="Log class for this day"
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {selectedClasses.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-sm">
                  <CalendarDays size={28} className="mx-auto mb-2 opacity-40" />
                  No classes logged.
                  <br />
                  <button
                    onClick={() => navigate(`/log?date=${format(selectedDate, 'yyyy-MM-dd')}`)}
                    className="text-blue-600 hover:underline mt-1 inline-block"
                  >
                    Log one now →
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedClasses.map((cls) => (
                    <ClassCard key={cls.id} cls={cls} onDeleted={handleDeleted} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="card p-6 text-center text-gray-400 text-sm">
              <CalendarDays size={32} className="mx-auto mb-2 opacity-30" />
              Click a day to see its classes
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

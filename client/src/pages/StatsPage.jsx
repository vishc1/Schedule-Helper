import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { BarChart2, BookOpen, Clock, Calendar, Star } from 'lucide-react';
import api from '../api/client';
import { useUser } from '../context/UserContext';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const BAR_COLOURS = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4','#ec4899'];

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="card p-4 flex items-start gap-3">
      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
        <Icon size={18} className="text-blue-600" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function StatsPage() {
  const { user } = useUser();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [monthly, setMonthly] = useState([]);
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [loadingMonthly, setLoadingMonthly] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    setLoadingMonthly(true);
    api.get(`/stats/monthly?year=${year}`)
      .then(setMonthly)
      .catch(console.error)
      .finally(() => setLoadingMonthly(false));
  }, [year]);

  useEffect(() => {
    api.get('/stats/profile').then(setProfile).catch(console.error);
  }, []);

  async function handleBarClick(data) {
    if (!data?.activePayload?.[0]) return;
    const m = data.activePayload[0].payload.month;
    setSelectedMonth(m);
    setLoadingSummary(true);
    try {
      const rows = await api.get(`/stats/summary?month=${m}`);
      setSummary(rows);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSummary(false);
    }
  }

  // Build full 12-month array (fill missing months with 0)
  const chartData = MONTH_NAMES.map((name, i) => {
    const monthKey = `${year}-${String(i + 1).padStart(2, '0')}`;
    const found = monthly.find((r) => r.month === monthKey);
    return { month: monthKey, name, class_count: found?.class_count || 0, total_minutes: found?.total_minutes || 0 };
  });

  const totals = profile?.totals || {};

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Profile header */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
          {(user?.display_name || user?.username || '?')[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.display_name || user?.username}
          </h1>
          <p className="text-sm text-gray-500">
            Member since {user?.created_at ? format(parseISO(user.created_at), 'MMMM yyyy') : '—'}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          icon={Calendar}
          label="Total Classes"
          value={totals.total_classes ?? '—'}
          sub="all time"
        />
        <StatCard
          icon={Clock}
          label="Total Minutes"
          value={totals.total_minutes ? `${Math.round(totals.total_minutes / 60)}h` : '—'}
          sub={totals.total_minutes ? `${totals.total_minutes} min` : 'logged'}
        />
        <StatCard
          icon={BookOpen}
          label="Subjects"
          value={totals.total_subjects ?? '—'}
          sub="unique"
        />
        <StatCard
          icon={Star}
          label="Last Class"
          value={totals.last_class ? format(parseISO(totals.last_class), 'MMM d') : '—'}
          sub={totals.last_class ? format(parseISO(totals.last_class), 'yyyy') : 'none yet'}
        />
      </div>

      {/* Yearly bar chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-600" />
            Monthly Classes — {year}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setYear((y) => y - 1)}
              className="px-3 py-1 text-sm rounded-lg hover:bg-gray-100 transition-colors"
            >
              ← {year - 1}
            </button>
            <button
              onClick={() => setYear((y) => y + 1)}
              disabled={year >= currentYear}
              className="px-3 py-1 text-sm rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-default"
            >
              {year + 1} →
            </button>
          </div>
        </div>

        {loadingMonthly ? (
          <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
        ) : (
          <>
            <p className="text-xs text-gray-400 mb-3">Click a bar to see subject breakdown for that month</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} onClick={handleBarClick} style={{ cursor: 'pointer' }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  formatter={(v, name) => [v, name === 'class_count' ? 'Classes' : 'Minutes']}
                  labelFormatter={(l) => l}
                />
                <Bar dataKey="class_count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={entry.month === selectedMonth ? '#1d4ed8' : '#3b82f6'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}
      </div>

      {/* Monthly subject breakdown */}
      {selectedMonth && (
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            Subject Breakdown —{' '}
            {format(parseISO(`${selectedMonth}-01`), 'MMMM yyyy')}
          </h2>

          {loadingSummary ? (
            <div className="h-32 flex items-center justify-center text-gray-400 text-sm">Loading…</div>
          ) : summary.length === 0 ? (
            <p className="text-gray-400 text-sm">No classes logged this month.</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(180, summary.length * 44)}>
              <BarChart data={summary} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis type="category" dataKey="subject" tick={{ fontSize: 12 }} width={120} />
                <Tooltip formatter={(v) => [v, 'Classes']} />
                <Bar dataKey="class_count" radius={[0, 4, 4, 0]}>
                  {summary.map((_, i) => (
                    <Cell key={i} fill={BAR_COLOURS[i % BAR_COLOURS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}

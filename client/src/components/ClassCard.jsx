import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, BookOpen, FileText, Edit2, Trash2, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import api from '../api/client';
import { useDevMode } from '../context/DevModeContext';

// Colour palette cycling by subject name hash
const COLOURS = [
  'bg-blue-100 text-blue-800 border-blue-200',
  'bg-purple-100 text-purple-800 border-purple-200',
  'bg-green-100 text-green-800 border-green-200',
  'bg-orange-100 text-orange-800 border-orange-200',
  'bg-pink-100 text-pink-800 border-pink-200',
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-yellow-100 text-yellow-800 border-yellow-200',
];

function subjectColour(subject) {
  let hash = 0;
  for (const ch of subject) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff;
  return COLOURS[Math.abs(hash) % COLOURS.length];
}

function formatTime(t) {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function ClassCard({ cls, onDeleted }) {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { devMode } = useDevMode();
  const colour = subjectColour(cls.subject);

  async function handleDelete() {
    // Dev mode: no confirmation dialog; normal mode: confirm first
    if (!devMode && !window.confirm(`Delete "${cls.subject}"?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/classes/${cls.id}`);
      onDeleted(cls.id);
    } catch (e) {
      alert(e.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={`rounded-lg border p-3 ${colour} space-y-1 ${devMode ? 'ring-1 ring-orange-300' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen size={14} className="shrink-0 mt-0.5" />
          <span className="font-semibold text-sm truncate">{cls.subject}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {!devMode && (
            <button
              onClick={() => navigate(`/log/${cls.id}`)}
              className="p-1 rounded hover:bg-black/10 transition-colors"
              title="Edit"
            >
              <Edit2 size={13} />
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className={`p-1 rounded transition-colors ${
              devMode
                ? 'bg-red-500 text-white hover:bg-red-600 px-2 py-0.5 text-xs font-bold flex items-center gap-1'
                : 'hover:bg-red-200'
            }`}
            title={devMode ? 'Quick delete (dev mode)' : 'Delete'}
          >
            {devMode ? (
              <>
                <Zap size={11} />
                Delete
              </>
            ) : (
              <Trash2 size={13} />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs opacity-75">
        {cls.start_time && (
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {formatTime(cls.start_time)}
          </span>
        )}
        {cls.duration_minutes && (
          <span>{cls.duration_minutes} min</span>
        )}
      </div>

      {cls.notes && (
        <div>
          <button
            className="text-xs flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity"
            onClick={() => setExpanded((v) => !v)}
          >
            <FileText size={11} />
            Notes
            {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
          {expanded && (
            <p className="text-xs mt-1 opacity-80 leading-relaxed">{cls.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}

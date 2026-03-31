import { useState } from 'react';

export default function ClassForm({ initial = {}, onSubmit, submitLabel = 'Save Class', loading }) {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    subject: initial.subject || '',
    class_date: initial.class_date || today,
    start_time: initial.start_time || '',
    duration_minutes: initial.duration_minutes || '',
    notes: initial.notes || '',
  });
  const [error, setError] = useState('');

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.subject.trim()) { setError('Subject is required'); return; }
    if (!form.class_date) { setError('Date is required'); return; }
    if (form.class_date > today) { setError('Cannot log a future class'); return; }

    try {
      await onSubmit({
        ...form,
        duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes, 10) : undefined,
        start_time: form.start_time || undefined,
        notes: form.notes || undefined,
      });
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject / Class Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.subject}
          onChange={update('subject')}
          placeholder="e.g. Math, Chemistry, Piano…"
          className="input-field"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Class Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={form.class_date}
            onChange={update('class_date')}
            max={today}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="time"
            value={form.start_time}
            onChange={update('start_time')}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Duration (minutes) <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="number"
          value={form.duration_minutes}
          onChange={update('duration_minutes')}
          min="1"
          max="600"
          placeholder="e.g. 60"
          className="input-field"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={form.notes}
          onChange={update('notes')}
          rows={3}
          placeholder="What did you cover? Any reminders…"
          className="input-field resize-none"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}

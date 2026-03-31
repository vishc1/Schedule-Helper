import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, UserPlus } from 'lucide-react';
import api from '../api/client';
import { useUser } from '../context/UserContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useUser();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim()) { setError('Please enter a username'); return; }
    setLoading(true);
    setError('');
    try {
      const user = await api.post('/users', {
        username: username.trim(),
        display_name: displayName.trim() || undefined,
      });
      login(user);
      navigate('/calendar');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg mb-4">
            <CalendarDays size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Schedule Helper</h1>
          <p className="text-gray-500 mt-2">Track your classes, stay on top of your schedule</p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <UserPlus size={20} className="text-blue-600" />
            Sign In or Create Profile
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. vishwesh"
                className="input-field"
                autoFocus
                autoComplete="username"
              />
              <p className="text-xs text-gray-400 mt-1">
                New username? A profile is created automatically.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Name <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Vishwesh"
                className="input-field"
                autoComplete="name"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-2.5">
              {loading ? 'Loading…' : 'Continue →'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Each username has a private profile. No password required.
        </p>
      </div>
    </div>
  );
}

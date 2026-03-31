import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, BarChart2, LogOut, Lock, Unlock, KeyRound } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useDevMode } from '../context/DevModeContext';

export default function Navbar() {
  const { user, logout } = useUser();
  const { devMode, unlock, lock } = useDevMode();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (showModal) {
      setPassword('');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [showModal]);

  function handleLogout() {
    lock();
    logout();
    navigate('/');
  }

  function handleUnlock(e) {
    e.preventDefault();
    const ok = unlock(password);
    if (ok) {
      setShowModal(false);
      setPassword('');
      setError('');
    } else {
      setError('Incorrect password');
      setPassword('');
      inputRef.current?.focus();
    }
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-100 text-blue-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <>
      <nav className={`bg-white border-b sticky top-0 z-50 transition-colors ${devMode ? 'border-orange-400' : 'border-gray-200'}`}>
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          {/* Brand */}
          <span className="font-bold text-blue-700 text-lg flex items-center gap-2">
            <CalendarDays size={20} />
            Schedule Helper
          </span>

          {/* Nav links */}
          <div className="flex items-center gap-1">
            <NavLink to="/calendar" className={linkClass}>
              <CalendarDays size={16} />
              Calendar
            </NavLink>
            <NavLink to="/stats" className={linkClass}>
              <BarChart2 size={16} />
              Stats
            </NavLink>
          </div>

          {/* Right side: user + dev toggle + logout */}
          <div className="flex items-center gap-2">
            {/* User badge */}
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                {(user?.display_name || user?.username || '?')[0].toUpperCase()}
              </div>
              <span className="hidden sm:block font-medium">
                {user?.display_name || user?.username}
              </span>
            </div>

            {/* Dev mode toggle — top right */}
            {devMode ? (
              <button
                onClick={lock}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-orange-100 text-orange-700 border border-orange-300 text-xs font-bold hover:bg-orange-200 transition-colors"
                title="Exit dev mode"
              >
                <Unlock size={13} />
                DEV
              </button>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-gray-400 border border-gray-200 text-xs hover:bg-gray-50 hover:text-gray-600 transition-colors"
                title="Enter dev mode"
              >
                <Lock size={13} />
                <span className="hidden sm:block">Dev</span>
              </button>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
              title="Switch user"
            >
              <LogOut size={15} />
              <span className="hidden sm:block">Switch</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Dev mode password modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center px-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                <KeyRound size={20} className="text-orange-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-800">Enter Dev Mode</h2>
                <p className="text-xs text-gray-400">Unlocks quick-delete on all classes</p>
              </div>
            </div>

            <form onSubmit={handleUnlock} className="space-y-3">
              <input
                ref={inputRef}
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="Password"
                className="input-field"
                autoComplete="current-password"
              />
              {error && (
                <p className="text-red-600 text-sm">{error}</p>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

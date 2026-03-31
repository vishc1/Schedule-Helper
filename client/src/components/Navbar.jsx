import { NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, BarChart2, LogOut, User } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function Navbar() {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-100 text-blue-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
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

        {/* User + logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {(user?.display_name || user?.username || '?')[0].toUpperCase()}
            </div>
            <span className="hidden sm:block font-medium">
              {user?.display_name || user?.username}
            </span>
          </div>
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
  );
}

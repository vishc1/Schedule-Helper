import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import { DevModeProvider } from './context/DevModeContext';
import Navbar from './components/Navbar';
import DevModeBanner from './components/DevModeBanner';
import LoginPage from './pages/LoginPage';
import CalendarPage from './pages/CalendarPage';
import LogClassPage from './pages/LogClassPage';
import StatsPage from './pages/StatsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useUser();
  if (loading) return <div className="flex items-center justify-center h-screen text-gray-500">Loading…</div>;
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useUser();

  if (loading) return <div className="flex items-center justify-center h-screen text-gray-500">Loading…</div>;

  return (
    <>
      {user && <Navbar />}
      {user && <DevModeBanner />}
      <Routes>
        <Route path="/" element={user ? <Navigate to="/calendar" replace /> : <LoginPage />} />
        <Route path="/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
        <Route path="/log" element={<ProtectedRoute><LogClassPage /></ProtectedRoute>} />
        <Route path="/log/:id" element={<ProtectedRoute><LogClassPage /></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute><StatsPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <DevModeProvider>
      <UserProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </UserProvider>
    </DevModeProvider>
  );
}

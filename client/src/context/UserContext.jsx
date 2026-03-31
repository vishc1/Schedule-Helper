import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, try to restore session from localStorage
  useEffect(() => {
    async function restore() {
      const stored = localStorage.getItem('sh_user');
      if (!stored) { setLoading(false); return; }

      try {
        const saved = JSON.parse(stored);
        // Verify the user still exists on the server
        const fresh = await api.get(`/users/${saved.username}`);
        setUser(fresh);
      } catch {
        localStorage.removeItem('sh_user');
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  function login(userData) {
    setUser(userData);
    localStorage.setItem('sh_user', JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('sh_user');
  }

  return (
    <UserContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}

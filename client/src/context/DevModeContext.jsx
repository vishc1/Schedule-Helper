import { createContext, useContext, useState } from 'react';

// Change this password to whatever you want
const DEV_PASSWORD = 'devmode123';

const DevModeContext = createContext(null);

export function DevModeProvider({ children }) {
  const [devMode, setDevMode] = useState(false);

  function unlock(password) {
    if (password === DEV_PASSWORD) {
      setDevMode(true);
      return true;
    }
    return false;
  }

  function lock() {
    setDevMode(false);
  }

  return (
    <DevModeContext.Provider value={{ devMode, unlock, lock }}>
      {children}
    </DevModeContext.Provider>
  );
}

export function useDevMode() {
  return useContext(DevModeContext);
}

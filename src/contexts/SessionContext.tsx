import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { waitForAnonymousUser } from '../firebase/config';

interface SessionContextValue {
  uid: string | null;
  name: string;
  roomId: string;
  loadingAuth: boolean;
  setNameAndRoom: (name: string, roomId: string) => void;
  clearSession: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

const STORAGE_KEY = 'sapoverde-session';

interface StoredSession {
  name: string;
  roomId: string;
}

function loadStored(): StoredSession {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { name: '', roomId: '' };
    return JSON.parse(raw) as StoredSession;
  } catch {
    return { name: '', roomId: '' };
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [uid, setUid] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [{ name, roomId }, setStored] = useState<StoredSession>(loadStored);

  useEffect(() => {
    waitForAnonymousUser()
      .then((user) => setUid(user.uid))
      .finally(() => setLoadingAuth(false));
  }, []);

  const setNameAndRoom = useCallback((newName: string, newRoomId: string) => {
    const next = { name: newName, roomId: newRoomId };
    setStored(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const clearSession = useCallback(() => {
    setStored({ name: '', roomId: '' });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <SessionContext.Provider value={{ uid, name, roomId, loadingAuth, setNameAndRoom, clearSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession deve ser usado dentro de SessionProvider');
  return ctx;
}

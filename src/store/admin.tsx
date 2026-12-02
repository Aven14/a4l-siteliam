import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as api from "../lib/api";

interface AdminAuthValue {
  authed: boolean;
  ready: boolean;
  signIn: (password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .session()
      .then((result) => {
        if (active) setAuthed(result.authed);
      })
      .catch(() => {
        if (active) setAuthed(false);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (password: string) => {
    try {
      await api.login(password);
      setAuthed(true);
      return true;
    } catch (error) {
      if (error instanceof api.ApiError && error.status === 401) return false;
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setAuthed(false);
    }
  }, []);

  const value = useMemo(
    () => ({ authed, ready, signIn, signOut }),
    [authed, ready, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth doit être utilisé dans un AdminAuthProvider");
  }
  return context;
}

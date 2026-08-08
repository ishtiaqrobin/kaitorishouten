import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  readSession,
  signInDemo,
  signOutDemo,
  writeSession,
  type DemoUser,
} from "@/lib/demo-auth";

type AuthValue = {
  user: DemoUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => DemoUser | null;
  signOut: () => void;
  updateProfile: (patch: Partial<DemoUser>) => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(readSession());
    setReady(true);
    const sync = () => setUser(readSession());
    window.addEventListener("kaitori-auth-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("kaitori-auth-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const signIn = useCallback((email: string, password: string) => {
    const result = signInDemo(email, password);
    if (result) setUser(result);
    return result;
  }, []);

  const signOut = useCallback(() => {
    signOutDemo();
    setUser(null);
  }, []);

  const updateProfile = useCallback((patch: Partial<DemoUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      writeSession(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ user, ready, signIn, signOut, updateProfile }),
    [user, ready, signIn, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

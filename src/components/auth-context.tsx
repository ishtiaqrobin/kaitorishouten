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
  clearSession,
  readProfileEdits,
  readToken,
  writeProfileEdits,
  writeToken,
  type DemoUser,
  type ProfileEdits,
} from "@/lib/demo-auth";
import { signInServer, verifySessionServer } from "@/lib/auth.functions";

type AuthValue = {
  user: DemoUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<DemoUser | null>;
  signOut: () => void;
  updateProfile: (patch: ProfileEdits) => void;
};

const AuthContext = createContext<AuthValue | null>(null);

function withEdits(user: DemoUser): DemoUser {
  return { ...user, ...readProfileEdits() };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    /** Every session is re-validated by the server; localStorage is not trusted. */
    async function sync() {
      const token = readToken();
      if (!token) {
        if (active) setUser(null);
        return;
      }
      try {
        const verified = await verifySessionServer({ data: { token } });
        if (active) setUser(verified ? withEdits(verified) : null);
      } catch {
        if (active) setUser(null);
      }
    }

    void sync().finally(() => {
      if (active) setReady(true);
    });

    const onChange = () => void sync();
    window.addEventListener("kaitori-auth-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      active = false;
      window.removeEventListener("kaitori-auth-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const result = await signInServer({ data: { email, password } });
      if (!result) return null;
      writeToken(result.token);
      const next = withEdits(result.user);
      setUser(next);
      return next;
    } catch {
      return null;
    }
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback((patch: ProfileEdits) => {
    setUser((prev) => {
      if (!prev) return prev;
      const edits = { ...readProfileEdits(), ...patch };
      writeProfileEdits(edits);
      return { ...prev, ...edits };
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

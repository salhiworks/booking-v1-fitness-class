import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type AdminAuthState = {
  loading: boolean;
  verifyingAdmin: boolean;
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  reverify: () => Promise<void>;
};

const Ctx = createContext<AdminAuthState | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verifyingAdmin, setVerifyingAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const checkAdminRow = useCallback(async (uid: string) => {
    // Use maybeSingle to safely handle "no row" without throwing.
    const { data, error } = await supabase
      .from("admin_users")
      .select("id, user_id")
      .eq("user_id", uid)
      .maybeSingle();
    if (error) {
      // Do not log out automatically because of a transient error.
      // eslint-disable-next-line no-console
      console.warn("admin lookup error", error.message);
      return false;
    }
    return !!data;
  }, []);

  const verifyAdmin = useCallback(
    async (current: Session | null) => {
      if (!current?.user) {
        setIsAdmin(false);
        return;
      }
      setVerifyingAdmin(true);
      try {
        // Reconfirm the user object from auth (matches spec: getUser after getSession)
        const { data: userRes } = await supabase.auth.getUser();
        const u = userRes?.user ?? current.user;
        if (!mountedRef.current) return;
        setUser(u);
        const ok = await checkAdminRow(u.id);
        if (!mountedRef.current) return;
        setIsAdmin(ok);
      } finally {
        if (mountedRef.current) setVerifyingAdmin(false);
      }
    },
    [checkAdminRow]
  );

  // Initial load: getSession, then verify admin if signed in.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);
        if (data.session) {
          await verifyAdmin(data.session);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [verifyAdmin]);

  // Listen for auth changes. Do NOT manually clear storage or sign out on errors.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      // Supabase: never await another Supabase call inside this callback (it can
      // deadlock the client, e.g. "Verifying access" forever). Run it right after.
      setTimeout(async () => {
        setSession(s ?? null);
        setUser(s?.user ?? null);
        if (event === "SIGNED_OUT") {
          setIsAdmin(false);
          setAuthError(null);
          return;
        }
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          if (s) await verifyAdmin(s);
        }
        if (event === "USER_UPDATED" && s) {
          await verifyAdmin(s);
        }
      }, 0);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [verifyAdmin]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setAuthError(error.message);
        throw error;
      }
      setSession(data.session);
      setUser(data.user);
      await verifyAdmin(data.session);
    },
    [verifyAdmin]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const reverify = useCallback(async () => {
    if (session) await verifyAdmin(session);
  }, [session, verifyAdmin]);

  return (
    <Ctx.Provider
      value={{
        loading,
        verifyingAdmin,
        session,
        user,
        isAdmin,
        authError,
        signIn,
        signOut,
        reverify,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
}

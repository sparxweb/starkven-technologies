"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isEmailVerifiedUser } from "@/lib/supabase/config";

export interface AuthUserSummary {
  id: string;
  email: string;
  fullName: string;
}

interface AuthContextValue {
  user: AuthUserSummary | null;
  isAuthenticated: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  loading: false,
  signOut: async () => {},
});

interface AuthProviderProps {
  initialUser: AuthUserSummary | null;
  children: ReactNode;
}

function toUserSummary(
  user: {
    id: string;
    email?: string | null;
    email_confirmed_at?: string | null;
    confirmed_at?: string | null;
    user_metadata?: Record<string, unknown>;
  } | null | undefined
): AuthUserSummary | null {
  if (!user || !isEmailVerifiedUser(user)) {
    return null;
  }
  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  return {
    id: user.id,
    email: user.email ?? "",
    fullName: metaName,
  };
}

export function AuthProvider({ initialUser, children }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [loading, setLoading] = useState(false);
  const prevAuthRef = useRef<boolean>(Boolean(initialUser));

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const nextUser = toUserSummary(data.session?.user);
      setUser(nextUser);
      setLoading(false);
      const nextAuth = Boolean(nextUser);
      if (prevAuthRef.current !== nextAuth) {
        prevAuthRef.current = nextAuth;
        router.refresh();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = toUserSummary(session?.user);
      setUser(nextUser);
      setLoading(false);
      const nextAuth = Boolean(nextUser);
      if (prevAuthRef.current !== nextAuth) {
        prevAuthRef.current = nextAuth;
        router.refresh();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    router.push("/");
    router.refresh();
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      signOut,
    }),
    [user, loading, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

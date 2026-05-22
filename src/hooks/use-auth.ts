import { useEffect, useState, useCallback } from "react";

const KEY = "afrimin.auth";

export type Tier = "free" | "pro";
export type AuthUser = { email: string; name: string; tier: Tier };

function read(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function write(u: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (u) localStorage.setItem(KEY, JSON.stringify(u));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("afrimin.auth.change"));
}

export function getAuthSync(): AuthUser | null {
  return read();
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => read());

  useEffect(() => {
    const sync = () => setUser(read());
    window.addEventListener("afrimin.auth.change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("afrimin.auth.change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const login = useCallback((email: string, name?: string) => {
    const u: AuthUser = { email, name: name || email.split("@")[0], tier: "free" };
    write(u);
  }, []);

  const logout = useCallback(() => write(null), []);

  const upgrade = useCallback(() => {
    const current = read();
    if (current) write({ ...current, tier: "pro" });
  }, []);

  const downgrade = useCallback(() => {
    const current = read();
    if (current) write({ ...current, tier: "free" });
  }, []);

  return { user, login, logout, upgrade, downgrade };
}

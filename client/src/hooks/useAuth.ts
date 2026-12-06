import { useState, useEffect } from "react";
import { fetchSession } from "../api/auth";
import type { User } from "../types/";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  useEffect(() => {
    async function loadSession() {
      try {
        const session = await fetchSession();
        setUser(session);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, []);
  return { user, loading };
}

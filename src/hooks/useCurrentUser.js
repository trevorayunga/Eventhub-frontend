// Who is logged in?
// In the real app this reads from AuthContext (so the Navbar updates right after login).
// With no provider (pages rendered on their own in tests) it asks the backend, GET /auth/me.
import { useContext, useEffect, useState } from "react";
import client from "../api/client";
import { auth } from "../firebase";
import { AuthContext } from "../context/AuthContext";

export default function useCurrentUser() {
  const ctx = useContext(AuthContext);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const hasProvider = Boolean(ctx);

  useEffect(() => {
    if (hasProvider) return undefined;
    let ignore = false;
    // Wait until Firebase has restored the saved login, then ask the backend.
    Promise.resolve(auth.authStateReady?.())
      .then(() => client.get("/auth/me"))
      .then(({ data }) => {
        if (!ignore) setUser(data);
      })
      .catch(() => {
        if (!ignore) setUser(null); // 401 = not logged in (or not synced yet)
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [hasProvider]);

  if (ctx) return { user: ctx.user, loading: ctx.loading };
  return { user, loading };
}
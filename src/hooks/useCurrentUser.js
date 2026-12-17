// Asks the backend who is logged in (GET /auth/me returns {id, name, email, role, ...}).
// user is null when nobody is logged in. Written as its own hook so it is easy to
// swap for A's useAuth later: only this file would change.
import { useEffect, useState } from "react";
import client from "../api/client";
import { auth } from "../firebase";

export default function useCurrentUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  return { user, loading };
}

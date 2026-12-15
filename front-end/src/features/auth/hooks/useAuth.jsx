import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { AUTH_API_BASE_URL } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    user: null,
    accessToken: null,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState("visitor");
  const refreshInProgress = useRef(false);

  const setAccessToken = useCallback((token) => {
    setAuth((prev) => ({
      ...prev,
      accessToken: token,
    }));
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      const refreshResponse = await fetch(
        `${AUTH_API_BASE_URL}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (refreshResponse.status !== 200) {
        throw new Error("No valid session");
      }

      const refreshData = await refreshResponse.json();
      const accessToken = refreshData.accessToken;

      if (!accessToken) {
        throw new Error("No access token returned");
      }

      const userResponse = await fetch(
        `${AUTH_API_BASE_URL}/auth/users/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!userResponse.ok) {
        throw new Error("Failed to retrieve user");
      }

      const user = await userResponse.json();

      setAuth({
        user,
        accessToken,
      });
      setUserRole(user.role || "user");
      return accessToken;
    } catch (error) {
      setAuth({
        user: null,
        accessToken: null,
      });
      setUserRole("visitor");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAccessToken = useCallback(async () => {
    if (refreshInProgress.current) return null;

    refreshInProgress.current = true;
    try {
      const response = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Session refresh failed");

      const { accessToken } = await response.json();
      if (!accessToken) throw new Error("Refresh response did not include a token");

      setAccessToken(accessToken);
      return accessToken;
    } catch {
      setAuth({ user: null, accessToken: null });
      setUserRole("visitor");
      return null;
    } finally {
      refreshInProgress.current = false;
    }
  }, [setAccessToken]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!auth.accessToken) return;

    const timer = window.setInterval(() => {
      void refreshAccessToken();
    }, 12 * 60 * 1000);

    return () => window.clearInterval(timer);
  }, [auth.accessToken, refreshAccessToken]);

  const logoutLocal = useCallback(() => {
    setAuth({
      user: null,
      accessToken: null,
    });
    setUserRole("visitor");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        user: auth.user,
        accessToken: auth.accessToken,
        setAuth,
        setAccessToken,
        initializeAuth,
        refreshAccessToken,
        logoutLocal,
        userRole,
        setUserRole,
        isLoading,
        isAuthenticated: Boolean(auth.user && auth.accessToken),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}




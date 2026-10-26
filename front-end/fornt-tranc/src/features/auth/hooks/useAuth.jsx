import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AuthContext = createContext(null);

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:3000`;

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    user: null,
    accessToken: null,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState("visitor");

  const setAccessToken = useCallback((token) => {
    setAuth((prev) => ({
      ...prev,
      accessToken: token,
    }));
  }, []);

  const initializeAuth = useCallback(async () => {
    try {
      // 1. Restore the session using the HttpOnly cookie.
      const refreshResponse = await fetch(
        `${API_BASE_URL}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!refreshResponse.ok) {
        throw new Error("No valid session");
      }

      const refreshData = await refreshResponse.json();
      const accessToken = refreshData.accessToken;

      if (!accessToken) {
        throw new Error("No access token returned");
      }

      // 2. Retrieve the current user from the backend.
      const userResponse = await fetch(
        `${API_BASE_URL}/auth/users/me`,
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

      // 3. Save the authenticated state.
      setAuth({
        user,
        accessToken,
      });
      setUserRole(user.role || "user");
    } catch (error) {
      // No valid session, or initialization failed.
      setAuth({
        user: null,
        accessToken: null,
      });
      setUserRole("visitor");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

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












// import { createContext, useContext, useState } from "react";

// const AuthContext = createContext();

// export function AuthProvider({ children }) {
//     const [auth, setAuth] = useState({
//         user: {
//             username: "",
//             email: "",
//             role: "",
//             createdAt: null,
//             updatedAt: null,
//             id: null,
//         },
//         accessToken: null,
//         refreshToken: null,
//     });
//     const [userRole, setUserRole] = useState("visitor");

//     const setAccessToken = (token) => {
//         setAuth((prev) => ({
//             ...prev,
//             accessToken: token,
//         }));
//     };

//     return (
//         <AuthContext.Provider value={{ auth, setAuth, setAccessToken, userRole, setUserRole }}>
//             {children}
//         </AuthContext.Provider>
//     );
// }

// export function useAuth() {
//     return useContext(AuthContext);
// }




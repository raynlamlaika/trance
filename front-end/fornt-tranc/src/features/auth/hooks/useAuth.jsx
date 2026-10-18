import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState({
        user: {
            username: "",
            email: "",
            role: "",
            createdAt: null,
            updatedAt: null,
            id: null,
        },
        accessToken: null,
        refreshToken: null,
    });
    const [userRole, setUserRole] = useState("visitor");

    const setAccessToken = (token) => {
        setAuth((prev) => ({
            ...prev,
            accessToken: token,
        }));
    };

    return (
        <AuthContext.Provider value={{ auth, setAuth, setAccessToken, userRole, setUserRole }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

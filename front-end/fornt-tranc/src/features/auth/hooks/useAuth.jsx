import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children })
{
    const [userRole, setUserRole] = useState("visitor");
    const [auth, setAuth] = useState({
        user: null,
        accessToken: null,
        refreshToken: null
    });

    return (
        <AuthContext.Provider value={{ userRole, setUserRole, auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    );
}
export function useAuth()
{
    return useContext(AuthContext);
}

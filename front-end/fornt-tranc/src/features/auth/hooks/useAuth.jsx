import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children })
{
    const [userRole, setUserRole] = useState("visitor");
    return (
        <AuthContext.Provider value={{ userRole, setUserRole }}>
            {children}
        </AuthContext.Provider>
    );
}
export function useAuth()
{
    return useContext(AuthContext);
}

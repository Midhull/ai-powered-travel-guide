import React, { createContext, useContext, useState, useEffect } from "react";
import initialUsers from "@/db/users.json";

type Role = "user" | "admin" | null;

interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    password?: string; // Only for internal DB simulation
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string, isAdminMode: boolean) => Promise<boolean>;
    register: (name: string, email: string, password: string) => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [dbUsers, setDbUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load DB from localStorage or seed
        const storedDb = localStorage.getItem("wandr_db_users");
        const currentDb = storedDb ? JSON.parse(storedDb) : initialUsers;
        setDbUsers(currentDb);
        if (!storedDb) localStorage.setItem("wandr_db_users", JSON.stringify(currentDb));

        // Load active session
        const storedUser = localStorage.getItem("wandr_active_user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string, isAdminMode: boolean) => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const foundUser = dbUsers.find(u => u.email === email && u.password === password);

        if (foundUser) {
            if (isAdminMode && foundUser.role !== "admin") return false;

            const sessionUser = { ...foundUser };
            delete sessionUser.password;

            setUser(sessionUser);
            localStorage.setItem("wandr_active_user", JSON.stringify(sessionUser));
            return true;
        }
        return false;
    };

    const register = async (name: string, email: string, password: string) => {
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (dbUsers.find(u => u.email === email)) return false;

        const newUser: User = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            email,
            password,
            role: "user"
        };

        const newDb = [...dbUsers, newUser];
        setDbUsers(newDb);
        localStorage.setItem("wandr_db_users", JSON.stringify(newDb));

        // Auto-login after register
        const sessionUser = { ...newUser };
        delete sessionUser.password;
        setUser(sessionUser);
        localStorage.setItem("wandr_active_user", JSON.stringify(sessionUser));

        return true;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("wandr_active_user");
        window.location.href = "/";
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

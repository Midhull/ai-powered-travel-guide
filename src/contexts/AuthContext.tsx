import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    bio?: string;
    avatar_url?: string;
    travel_preferences?: any;
    created_at?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (e: string, p: string) => Promise<boolean>;
    register: (n: string, e: string, p: string) => Promise<boolean>;
    loginWithOAuth: (p: 'google' | 'facebook') => Promise<void>;
    verifyOtp: (e: string, t: string) => Promise<boolean>;
    logout: () => void;
    updateProfile: (u: Partial<User>) => Promise<{ success: boolean; error?: string }>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const pullSession = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
                setUser({
                    id: session.user.id,
                    name: profile?.name || session.user.user_metadata.name || 'Explorer',
                    email: session.user.email || '',
                    role: profile?.role || 'user',
                    bio: profile?.bio || '',
                    avatar_url: profile?.avatar_url || '',
                    travel_preferences: profile?.travel_preferences || {},
                    created_at: profile?.created_at
                });
            } else {
                setUser(null);
            }
        } catch (e) {
            console.error("Session Alert:", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        pullSession();
        const { data: { subscription } } = supabase.auth.onAuthStateChange(() => pullSession());
        return () => subscription.unsubscribe();
    }, []);

    const login = async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return !!data.user;
    };

    const register = async (name: string, email: string, password: string) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name } }
        });
        if (error) throw error;
        return !!data.user;
    };

    const loginWithOAuth = async (provider: 'google' | 'facebook') => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider,
            options: { redirectTo: window.location.origin }
        });
        if (error) throw error;
    };

    const verifyOtp = async (email: string, token: string) => {
        const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'signup' });
        if (error) throw error;
        return !!data.user;
    };

    const updateProfile = async (updates: Partial<User>) => {
        if (!user) return { success: false, error: "No session" };
        try {
            const { error } = await supabase.from('profiles').upsert(
                { id: user.id, email: user.email, ...updates },
                { onConflict: 'id' }
            );
            if (error) throw error;
            if (updates.name) await supabase.auth.updateUser({ data: { name: updates.name } });
            setUser({ ...user, ...updates });
            return { success: true };
        } catch (e: any) {
            return { success: false, error: e.message };
        }
    };

    const logout = async () => {
        try {
            await supabase.auth.signOut();
        } catch (e) {
            console.error("Logout error:", e);
        } finally {
            setUser(null);
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = "/";
        }
    };

    return (
        <AuthContext.Provider value={{
            user, isAuthenticated: !!user, login, register, loginWithOAuth, verifyOtp, logout, updateProfile, isLoading
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth missing Provider");
    return context;
};

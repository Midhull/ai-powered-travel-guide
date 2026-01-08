import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Compass, Sparkles, ArrowRight, Loader2, Mail, Lock, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function Login() {
    const { login, register, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(false);
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [isRegisterMode, setIsRegisterMode] = useState(false);

    // Form States
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");

    const from = location.state?.from || "/";

    useEffect(() => {
        if (isAuthenticated) {
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, from]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isRegisterMode) {
                const success = await register(name, email, password);
                if (success) {
                    toast.success("Account created successfully!", {
                        description: `Welcome to WandrAI, ${name}.`,
                    });
                } else {
                    toast.error("Registration failed", {
                        description: "Email might already be in use.",
                    });
                }
            } else {
                const success = await login(email, password, isAdminMode);
                if (success) {
                    toast.success("Welcome back!", {
                        description: "Your session has been restored.",
                    });
                } else {
                    toast.error("Invalid credentials", {
                        description: "Check your email and password.",
                    });
                }
            }
        } catch (error) {
            toast.error("An error occurred", {
                description: "Please try again later.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
            <div className="fixed inset-0 -z-10 pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px]" />
            </div>

            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="glass-panel-strong rounded-[2.5rem] p-8 md:p-10 border border-white/10 shadow-2xl relative">
                    <div className="flex justify-center mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center relative">
                            <Compass className="w-8 h-8 text-primary animate-spin-slow" />
                            <div className="absolute -top-1 -right-1">
                                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                            </div>
                        </div>
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-display font-bold mb-2">
                            {isRegisterMode ? "Create Account" : "Welcome Back"}
                        </h1>
                        <p className="text-muted-foreground">
                            {isRegisterMode ? "Sign up to start your journey." : "Sign in to unlock your next adventure."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <AnimatePresence mode="popLayout">
                                {isRegisterMode && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2"
                                    >
                                        <Label htmlFor="name">Full Name</Label>
                                        <div className="relative group">
                                            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <Input
                                                id="name"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="John Doe"
                                                className="pl-12 h-12 bg-white/5 border-white/10 rounded-xl focus:border-primary/50"
                                                required
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="explorer@wandr.ai"
                                        className="pl-12 h-12 bg-white/5 border-white/10 rounded-xl focus:border-primary/50"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    <Input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="pl-12 h-12 bg-white/5 border-white/10 rounded-xl focus:border-primary/50"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {!isRegisterMode && (
                            <div className="flex items-center justify-between py-2">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={isAdminMode}
                                        onChange={(e) => setIsAdminMode(e.target.checked)}
                                        className="w-4 h-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary shadow-sm"
                                    />
                                    <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">Admin Login</span>
                                </label>
                                <button type="button" className="text-sm text-primary hover:underline font-medium">Forgot Password?</button>
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {isRegisterMode ? "Create Account" : "Sign In"}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-white/5 text-center">
                        <p className="text-muted-foreground text-sm">
                            {isRegisterMode ? "Already have an account?" : "Don't have an account?"}
                            <button
                                type="button"
                                onClick={() => setIsRegisterMode(!isRegisterMode)}
                                className="text-primary hover:underline ml-1 font-medium"
                            >
                                {isRegisterMode ? "Sign in now" : "Create one now"}
                            </button>
                        </p>
                    </div>

                    <div className="absolute -bottom-12 left-0 right-0 text-center uppercase tracking-widest text-[10px] font-bold text-muted-foreground/30 pointer-events-none">
                        {isRegisterMode ? "Registration Mode" : (isAdminMode ? "Proceeding as Administrator" : "Proceeding as Explorer")}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

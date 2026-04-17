import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Compass, Sparkles, ArrowRight, Loader2, Mail, Lock, User as UserIcon, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function Login() {
    const { login, register, verifyOtp, loginWithOAuth, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [isOtpMode, setIsOtpMode] = useState(false);

    // Form States
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [otpToken, setOtpToken] = useState("");

    const from = location.state?.from || "/";

    useEffect(() => {
        if (isAuthenticated) {
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, from]);

    const handleSocialLogin = async (provider: 'google' | 'facebook') => {
        setIsLoading(true);
        try {
            await loginWithOAuth(provider);
        } catch (error) {
            toast.error(`${provider} Login failed`, {
                description: "There was a problem connecting to your account."
            });
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isRegisterMode) {
                const success = await register(name, email, password);
                if (success) {
                    setIsOtpMode(true);
                    toast.success("Verification code sent!", {
                        description: "Check your Gmail for your 6-digit access code.",
                    });
                } else {
                    toast.error("Registration failed", {
                        description: "Email might already be in use.",
                    });
                }
            } else {
                const success = await login(email, password, false);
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

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const success = await verifyOtp(email, otpToken);
            if (success) {
                toast.success("Identity verified!", {
                    description: "Your account is now active. Welcome explorer!",
                });
                navigate("/");
            } else {
                toast.error("Invalid Code", {
                    description: "The OTP entered is incorrect or expired.",
                });
            }
        } catch (error) {
            toast.error("Verification failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] flex flex-col lg:flex-row overflow-hidden relative font-sans">
            <div className="fixed inset-0 -z-10 bg-grid-white/[0.02] pointer-events-none" />
            
            {/* Left Side: Brand Showcase */}
            <motion.div 
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-purple-600/10" />
                <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
                
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-12">
                        <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/40">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-3xl font-display font-bold text-white tracking-tight">WandrAI</span>
                    </div>
                    
                    <h2 className="text-6xl font-display font-bold text-white leading-tight mb-6">
                        Travel at the <br />
                        <span className="text-gradient-primary">Speed of AI.</span>
                    </h2>
                    <p className="text-xl text-white/50 max-w-md leading-relaxed">
                        The elite platform for modern explorers. Secure your journey with WandrAI's encrypted verification system.
                    </p>
                </div>

                <div className="relative z-10 flex gap-12">
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-white">4.9/5</p>
                        <p className="text-sm text-white/40 uppercase tracking-widest font-bold">App Rating</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold text-white">124k+</p>
                        <p className="text-sm text-white/40 uppercase tracking-widest font-bold">Trips Planned</p>
                    </div>
                </div>
            </motion.div>

            {/* Right Side: Auth Portal */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-24">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-[440px]"
                >
                    <AnimatePresence mode="wait">
                        {isOtpMode ? (
                            <motion.div
                                key="otp"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center lg:text-left">
                                    <h1 className="text-4xl font-display font-bold text-white mb-3">Verify Gmail</h1>
                                    <p className="text-white/40 leading-relaxed">
                                        We've sent a 6-digit verification code to <span className="text-primary font-bold">{email}</span>.
                                    </p>
                                </div>

                                <form onSubmit={handleVerifyOtp} className="space-y-6">
                                    <div className="space-y-4">
                                        <Label className="text-white/60 text-xs font-bold uppercase tracking-wider">Verification Code</Label>
                                        <div className="relative group">
                                            <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                            <Input
                                                value={otpToken}
                                                onChange={(e) => setOtpToken(e.target.value)}
                                                placeholder="Enter 6-digit code"
                                                maxLength={6}
                                                className="pl-12 h-16 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-white text-2xl tracking-[0.5em] font-mono transition-all"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-2xl shadow-primary/20 transition-all flex items-center justify-center gap-3"
                                    >
                                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify & Start Journey"}
                                    </Button>

                                    <button 
                                        type="button"
                                        onClick={() => setIsOtpMode(false)}
                                        className="w-full text-center text-xs font-bold text-white/20 hover:text-white/50 transition-colors uppercase tracking-[0.2em]"
                                    >
                                        Back to Sign up
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="auth"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-8"
                            >
                                <div className="text-center lg:text-left">
                                    <h1 className="text-4xl font-display font-bold text-white mb-3">
                                        {isRegisterMode ? "Create Account" : "Welcome Back"}
                                    </h1>
                                    <p className="text-white/40">
                                        {isRegisterMode ? "Securely join the WandrAI network." : "Welcome back to your travel hub."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button 
                                        type="button" 
                                        onClick={() => handleSocialLogin('google')}
                                        disabled={isLoading}
                                        className="flex items-center justify-center gap-3 h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 disabled:opacity-50 transition-all text-sm font-medium text-white"
                                    >
                                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                                        Google
                                    </button>
                                    <button 
                                        type="button" 
                                        onClick={() => handleSocialLogin('facebook')}
                                        disabled={isLoading}
                                        className="flex items-center justify-center gap-3 h-12 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 disabled:opacity-50 transition-all text-sm font-medium text-white"
                                    >
                                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3l-1 3h-2v6.8c4.56-.93 8-4.96 8-9.8z"/></svg>
                                        Facebook
                                    </button>
                                </div>

                                <div className="relative flex items-center gap-4 py-2">
                                    <div className="h-px w-full bg-white/5" />
                                    <span className="text-[10px] uppercase font-bold text-white/20 tracking-widest whitespace-nowrap">OR CONTINUE WITH EMAIL</span>
                                    <div className="h-px w-full bg-white/5" />
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {isRegisterMode && (
                                        <div className="space-y-2">
                                            <Label className="text-white/60 text-xs font-bold uppercase tracking-wider">Full Name</Label>
                                            <div className="relative group">
                                                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                                <Input
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    placeholder="John Doe"
                                                    className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-white placeholder:text-white/10 transition-all"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label className="text-white/60 text-xs font-bold uppercase tracking-wider">Email Address</Label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                            <Input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="explorer@wandr.ai"
                                                className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-white placeholder:text-white/10 transition-all"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-white/60 text-xs font-bold uppercase tracking-wider">Password</Label>
                                            {!isRegisterMode && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => toast.info("Password Reset Sent", { description: "Instruction sent to your email if it exists." })}
                                                    className="text-[10px] text-primary hover:text-primary/70 font-bold uppercase tracking-widest transition-colors"
                                                >
                                                    Forgot?
                                                </button>
                                            )}
                                        </div>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                                            <Input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-white placeholder:text-white/10 transition-all"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-6 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-2xl shadow-primary/20 transition-all flex items-center justify-center gap-3 group/btn"
                                        >
                                            {isLoading ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <>
                                                    <span className="tracking-tight">{isRegisterMode ? "Create Account" : "Sign In to Platform"}</span>
                                                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>

                                <div className="text-center">
                                    <p className="text-white/30 text-xs font-medium">
                                        {isRegisterMode ? "Already have an account?" : "New to the platform?"}
                                        <button
                                            type="button"
                                            onClick={() => setIsRegisterMode(!isRegisterMode)}
                                            className="text-primary hover:text-white ml-2 font-bold transition-colors"
                                        >
                                            {isRegisterMode ? "Sign in now" : "Create your account"}
                                        </button>
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-20 flex flex-col items-center">
                        <div className="px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-white/30">
                            <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                            Explorer Access
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { Megaphone, AlertTriangle, Info, Search, Loader2, ShieldAlert, Clock, MapPin, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCitySafetyData, SafetyData } from "@/services/safetyService";
import { toast } from "sonner";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function RealTimeAlerts() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const cityParam = searchParams.get("city");

    const [searchQuery, setSearchQuery] = useState(cityParam || "");
    const [isLoading, setIsLoading] = useState(false);
    const [safetyResult, setSafetyResult] = useState<SafetyData | null>(null);

    useEffect(() => {
        if (cityParam) {
            handleCheck(cityParam);
        }
    }, [cityParam]);

    const handleCheck = async (city: string = searchQuery) => {
        if (!city.trim()) return;
        setIsLoading(true);
        if (city !== cityParam) {
            navigate(`/real-time-alerts?city=${encodeURIComponent(city)}`, { replace: true });
        }

        try {
            const data = await getCitySafetyData(city);
            setSafetyResult(data);
            toast.success(`Scanning security feeds for ${city}.`);
        } catch (error: any) {
            console.error("Alerts Debug:", error);
            const errorMessage = error?.message || "Feed Connection Loss";
            toast.error("Security Link Error", {
                description: errorMessage
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <Navigation />

            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute top-[40%] left-[5%] w-[300px] h-[300px] bg-rose-500/5 rounded-full blur-[80px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Megaphone className="w-4 h-4 animate-bounce" />
                        Active Threat Monitoring
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-display font-bold mb-8 leading-tight"
                    >
                        Real-Time Security <br />
                        <span className="text-gradient from-amber-500 to-rose-500">Alert Console</span>
                    </motion.h1>

                    {/* Search Input */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-xl mx-auto"
                    >
                        <div className="glass-panel-strong p-2 rounded-[24px] border border-white/10 shadow-2xl flex items-center gap-2">
                            <div className="flex-1 flex items-center gap-4 px-6 h-14 bg-white/5 rounded-2xl border border-white/5 focus-within:border-primary/50 transition-all">
                                <Search className="w-5 h-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                                    placeholder="Scan for alerts in any city..."
                                    className="w-full bg-transparent border-none outline-none text-foreground font-medium placeholder:text-muted-foreground/40"
                                />
                            </div>
                            <Button
                                onClick={() => handleCheck()}
                                disabled={isLoading}
                                className="h-14 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-bold disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Scan Feed"}
                            </Button>
                        </div>
                    </motion.div>
                </div>

                <AnimatePresence mode="wait">
                    {safetyResult && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            className="max-w-4xl mx-auto"
                        >
                            <div className="space-y-6">
                                {safetyResult.alerts && safetyResult.alerts.length > 0 ? (
                                    safetyResult.alerts.map((alert, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="glass-panel-strong p-8 rounded-[2rem] border border-white/10 relative overflow-hidden group"
                                        >
                                            <div className={`absolute top-0 left-0 w-2 h-full ${alert.severity === 'critical' ? 'bg-rose-500' :
                                                    alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                                                }`} />

                                            <div className="flex justify-between items-start mb-6">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-lg ${alert.severity === 'critical' ? 'bg-rose-500/20 text-rose-500' :
                                                            alert.severity === 'warning' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-500'
                                                        }`}>
                                                        <ShieldAlert className="w-5 h-5" />
                                                    </div>
                                                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{alert.severity} Priority</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {alert.date}
                                                </div>
                                            </div>

                                            <h3 className="text-2xl font-bold mb-4">{alert.title}</h3>
                                            <p className="text-muted-foreground leading-relaxed mb-8 text-lg">
                                                {alert.description}
                                            </p>

                                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                                <div className="flex items-center gap-2 text-sm font-bold text-primary">
                                                    <MapPin className="w-4 h-4" /> {safetyResult.city}
                                                </div>
                                                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-white">
                                                    <Share2 className="w-4 h-4" /> Broadcast
                                                </Button>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="glass-panel-strong p-16 rounded-[3rem] border border-white/10 text-center">
                                        <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-8">
                                            <ShieldAlert className="w-10 h-10 text-emerald-500" />
                                        </div>
                                        <h3 className="text-3xl font-bold mb-4">Skies are Clear</h3>
                                        <p className="text-muted-foreground max-w-sm mx-auto">
                                            Our sensors haven't detected any active disruptions or security threats in {safetyResult.city} at this time.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

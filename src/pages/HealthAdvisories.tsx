import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { HeartPulse, Syringe, Droplet, Tent, Info, Search, Loader2, Heart, Hospital, Activity, ShieldCheck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCitySafetyData, SafetyData } from "@/services/safetyService";
import { toast } from "sonner";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function HealthAdvisories() {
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
            navigate(`/health-advisories?city=${encodeURIComponent(city)}`, { replace: true });
        }

        try {
            const data = await getCitySafetyData(city);
            setSafetyResult(data);
            toast.success(`Health intelligence for ${city} loaded.`);
        } catch (error: any) {
            console.error("Health Debug:", error);
            const errorMessage = error?.message || "Connection Failed";
            toast.error("Intelligence Link Failed", {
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
                <div className="absolute top-[10%] left-[10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <HeartPulse className="w-4 h-4" />
                        Bio-Secure Intelligence
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-display font-bold mb-8 leading-tight"
                    >
                        Medical & Health <br />
                        <span className="text-gradient from-emerald-500 to-blue-500">Advisory Portal</span>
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
                                    placeholder="Check health risks for any city..."
                                    className="w-full bg-transparent border-none outline-none text-foreground font-medium placeholder:text-muted-foreground/40"
                                />
                            </div>
                            <Button
                                onClick={() => handleCheck()}
                                disabled={isLoading}
                                className="h-14 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Analyze"}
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
                            className="max-w-5xl mx-auto space-y-8"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {/* Vaccination Requirement */}
                                <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-white/10 space-y-6">
                                    <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                        <Syringe className="w-7 h-7 text-blue-500" />
                                    </div>
                                    <h3 className="text-2xl font-bold">Vaccinations</h3>
                                    <div className="space-y-3">
                                        {safetyResult.health_advisories.vaccinations.map((v, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                                <span className="text-sm font-medium">{v}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Disease Risks */}
                                <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-white/10 space-y-6">
                                    <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                                        <Tent className="w-7 h-7 text-rose-500" />
                                    </div>
                                    <h3 className="text-2xl font-bold">Disease Risks</h3>
                                    <div className="space-y-3">
                                        {safetyResult.health_advisories.diseases.map((d, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                                                <Activity className="w-4 h-4 text-rose-500" />
                                                <span className="text-sm font-medium">{d}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Water Safety */}
                                <div className="glass-panel-strong p-10 rounded-[2.5rem] border border-white/10 space-y-6 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mx-auto">
                                        <Droplet className="w-7 h-7 text-emerald-500" />
                                    </div>
                                    <h3 className="text-2xl font-bold">Water Supply</h3>
                                    <p className="text-muted-foreground leading-relaxed italic">
                                        "{safetyResult.health_advisories.water_safety}"
                                    </p>
                                    <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20 uppercase tracking-widest px-4 py-1">
                                        Verified Status
                                    </Badge>
                                </div>
                            </div>

                            {/* Medical Facilities Grid */}
                            <div className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10">
                                <div className="flex items-center gap-4 mb-10">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Hospital className="w-6 h-6 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold">Medical Facilities</h3>
                                        <p className="text-sm text-muted-foreground">Certified Hospitals & Emergency Care in {safetyResult.city}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {safetyResult.facilities.hospitals.map((h, i) => (
                                        <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/50 transition-all group">
                                            <div className="flex justify-between items-start mb-4">
                                                <h4 className="text-lg font-bold group-hover:text-primary transition-colors">{h.name}</h4>
                                                <Badge variant="outline" className="text-[10px] uppercase font-bold text-blue-400 border-blue-400/20">Emergency Tier 1</Badge>
                                            </div>
                                            <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                                <MapPin className="w-4 h-4 shrink-0 text-primary mt-1" />
                                                {h.address}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

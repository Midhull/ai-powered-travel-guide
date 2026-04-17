import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import { Shield, Phone, Heart, Info, AlertTriangle, Search, Loader2, Siren, Globe, MapPin, ExternalLink, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getCitySafetyData, SafetyData } from "@/services/safetyService";
import { toast } from "sonner";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function EmergencyContacts() {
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
        // Update URL if searching manually without reloading page
        if (city !== cityParam) {
            navigate(`/emergency-contacts?city=${encodeURIComponent(city)}`, { replace: true });
        }

        try {
            const data = await getCitySafetyData(city);
            setSafetyResult(data);
            toast.success(`Emergency protocols for ${city} active.`);
        } catch (error: any) {
            console.error("Emergency Debug:", error);
            const errorMessage = error?.message || "Connection Failed";
            toast.error("Emergency Link Failed", {
                description: errorMessage
            });
        } finally {
            setIsLoading(false);
        }
    };

    const emergencyCards = safetyResult ? [
        {
            title: "Police Control",
            number: safetyResult.emergency_contacts.police,
            icon: Shield,
            color: "text-rose-500",
            bg: "bg-rose-500/10",
            border: "border-rose-500/20",
            action: "Connect to Dispatch"
        },
        {
            title: "Medical Emergency",
            number: safetyResult.emergency_contacts.ambulance,
            icon: Heart,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20",
            action: "Request Ambulance"
        },
        {
            title: "Fire & Rescue",
            number: safetyResult.emergency_contacts.fire,
            icon: AlertTriangle,
            color: "text-orange-500",
            bg: "bg-orange-500/10",
            border: "border-orange-500/20",
            action: "Report Incident"
        }
    ] : [];

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <Navigation />

            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[10%] right-[30%] w-[600px] h-[600px] bg-rose-500/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[10%] left-[20%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Siren className="w-4 h-4 animate-pulse" />
                        Global Emergency Network
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-display font-bold mb-8 leading-tight"
                    >
                        Immediate <br />
                        <span className="text-gradient from-rose-500 to-orange-500">Response Console</span>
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
                                    placeholder="Enter location for emergency protocols..."
                                    className="w-full bg-transparent border-none outline-none text-foreground font-medium placeholder:text-muted-foreground/40"
                                />
                            </div>
                            <Button
                                onClick={() => handleCheck()}
                                disabled={isLoading}
                                className="h-14 px-8 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Connect"}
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
                            {/* Emergency Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {emergencyCards.map((card, idx) => (
                                    <motion.div
                                        key={card.title}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * idx }}
                                        className={`glass-panel-strong p-8 rounded-[2.5rem] border ${card.border} relative overflow-hidden group`}
                                    >
                                        <div className={`absolute top-0 right-0 p-8 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-500`}>
                                            <card.icon className="w-32 h-32" />
                                        </div>

                                        <div className="relative z-10">
                                            <div className={`w-14 h-14 rounded-2xl ${card.bg} flex items-center justify-center mb-6`}>
                                                <card.icon className={`w-7 h-7 ${card.color}`} />
                                            </div>

                                            <h3 className="text-lg font-medium text-muted-foreground mb-1">{card.title}</h3>
                                            <div className="text-4xl font-display font-bold mb-8 tracking-tight">{card.number}</div>

                                            <Button className={`w-full h-12 rounded-xl ${card.bg} ${card.color} hover:opacity-80 border border-transparent hover:border-current transition-all font-bold flex items-center justify-between group-hover:pl-6`}>
                                                {card.action}
                                                <Phone className="w-4 h-4 ml-2" />
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Embassy & Facilities */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Embassy Intel */}
                                <div className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 relative overflow-hidden">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                            <Globe className="w-6 h-6 text-primary" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Diplomatic Mission</h3>
                                    </div>
                                    <p className="text-lg font-medium leading-relaxed text-muted-foreground mb-8">
                                        {safetyResult.emergency_contacts.embassy_info}
                                    </p>
                                    <div className="flex gap-4">
                                        <Button variant="outline" className="rounded-xl h-12 border-primary/20 text-primary hover:bg-primary/10">
                                            Locate on Map <MapPin className="w-4 h-4 ml-2" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                                            <AlertTriangle className="w-6 h-6 text-orange-500" />
                                        </div>
                                        <h3 className="text-2xl font-bold">Crisis Procedures</h3>
                                    </div>
                                    <div className="space-y-3">
                                        {safetyResult.safety_tips.map((tip, i) => (
                                            <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-start gap-4">
                                                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                                                <p className="text-sm text-muted-foreground">{tip}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}

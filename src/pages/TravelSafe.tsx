import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Shield, Phone, Heart, Info, AlertTriangle, CheckCircle2, Globe, MapPin, Search, Loader2, Siren, Crosshair, Map, Ghost, Building2, HeartPulse, ShieldCheck, Flame, Syringe, Droplet, Tent, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getCitySafetyData, SafetyData } from "@/services/safetyService";
import { toast } from "sonner";

export default function TravelSafe() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [safetyResult, setSafetyResult] = useState<SafetyData | null>(null);
    const navigate = useNavigate();

    const safetyStats = [
        { label: "Safe Destinations", value: "180+", icon: Globe, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { label: "Emergency Response", value: "< 2 min", icon: Phone, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Verified Facilities", value: "15k+", icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
    ];

    const categories = [
        {
            title: "Real-time Alerts",
            icon: AlertTriangle,
            color: "text-amber-500",
            description: "Immediate notifications for weather, local events, or travel disruptions in your current location.",
            status: "Operational"
        },
        {
            title: "Emergency Contacts",
            icon: Phone,
            color: "text-rose-500",
            description: "One-tap access to local authorities, embassies, and specialized medical assistance worldwide.",
            status: "Local Sync"
        },
        {
            title: "Health Advisories",
            icon: Heart,
            color: "text-emerald-500",
            description: "Up-to-date information on vaccinations, hospital ratings, and local health insurance requirements.",
            status: "Verified"
        }
    ];

    const handleCheck = async () => {
        if (!searchQuery.trim()) return;
        setIsLoading(true);
        setSafetyResult(null);
        try {
            const data = await getCitySafetyData(searchQuery);
            setSafetyResult(data);
            toast.success(`Safety intelligence for ${searchQuery} loaded.`);
        } catch (error: any) {
            console.error("Safety Portal Debug:", error);
            const errorMessage = error?.message || "Internal Intelligence Link Error";
            toast.error("Guardian Feed Error", {
                description: errorMessage + ". Please verify your API configuration."
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleFeatureClick = (title: string) => {
        const query = safetyResult?.city || searchQuery || "";
        const cityQuery = query ? `?city=${encodeURIComponent(query)}` : "";

        if (title === "Emergency Contacts") {
            navigate(`/emergency-contacts${cityQuery}`);
            return;
        }

        if (title === "Health Advisories") {
            navigate(`/health-advisories${cityQuery}`);
            return;
        }

        if (title === "Real-time Alerts") {
            navigate(`/real-time-alerts${cityQuery}`);
            return;
        }

        if (!safetyResult) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            toast.info(`Please enter a destination to view ${title}`, {
                description: "We'll gather real-time intelligence for you."
            });
            return;
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            <Navigation />

            {/* Dynamic Background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px]" />
            </div>

            <main className="container mx-auto px-4 pt-32 pb-24 relative z-10">
                {/* Header Section */}
                <div className="max-w-4xl mx-auto text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-widest mb-8"
                    >
                        <Shield className="w-4 h-4" />
                        Guardian AI Protocol Active
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-display font-bold mb-8 leading-tight"
                    >
                        Your Safety is Our <br />
                        <span className="text-gradient">Universal Priority</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto"
                    >
                        Travel with intelligence. WandrAI monitors global security feeds 24/7 to ensure
                        you're always one step ahead, wherever your heart leads.
                    </motion.p>
                </div>

                {/* Search & Location Bar */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="max-w-2xl mx-auto mb-16"
                >
                    <div className="glass-panel-strong p-2 rounded-[24px] border border-white/10 shadow-2xl flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-4 px-6 h-14 bg-white/5 rounded-2xl border border-white/5 focus-within:border-primary/50 transition-all">
                            <Search className="w-5 h-5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                                placeholder="Check safety score for any city..."
                                className="w-full bg-transparent border-none outline-none text-foreground font-medium placeholder:text-muted-foreground/40"
                            />
                        </div>
                        <Button
                            onClick={handleCheck}
                            disabled={isLoading}
                            className="h-14 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold disabled:opacity-50"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Check"}
                        </Button>
                    </div>
                </motion.div>

                <AnimatePresence mode="wait">
                    {safetyResult && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -40 }}
                            className="max-w-4xl mx-auto mb-20 space-y-8"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Scores Card */}
                                <div className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 shadow-2xl space-y-8">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-bold flex items-center gap-3">
                                            <Crosshair className="text-primary w-6 h-6" />
                                            {safetyResult.city} Intel
                                        </h3>
                                        <Badge className={safetyResult.last_updated === new Date().toISOString().split('T')[0] ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"}>
                                            {safetyResult.last_updated === new Date().toISOString().split('T')[0] ? "Guardian Protocol" : "Live Feed"}
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <div className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Safety Score</div>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-5xl font-display font-bold text-primary">{safetyResult.safety_score}</span>
                                                <span className="text-muted-foreground font-medium">/100</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${safetyResult.safety_score}%` }}
                                                    className="h-full bg-primary"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Health Score</div>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-5xl font-display font-bold text-emerald-500">{safetyResult.health_score}</span>
                                                <span className="text-muted-foreground font-medium">/100</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${safetyResult.health_score}%` }}
                                                    className="h-full bg-emerald-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-white/5 space-y-4">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                            <Map className="w-4 h-4" /> Neighborhood Watch
                                        </h4>
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                {safetyResult.neighborhoods.safe.map(area => (
                                                    <Badge key={area} variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/10">Safe: {area}</Badge>
                                                ))}
                                                {safetyResult.neighborhoods.caution.map(area => (
                                                    <Badge key={area} variant="outline" className="bg-rose-500/5 text-rose-500 border-rose-500/10">Caution: {area}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Contacts Card */}
                                <div id="contacts-section" className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 shadow-2xl space-y-8">
                                    <h3 className="text-2xl font-bold flex items-center gap-3">
                                        <Siren className="text-rose-500 w-6 h-6" />
                                        Emergency Hub
                                    </h3>

                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
                                                    <Shield className="w-5 h-5 text-rose-500" />
                                                </div>
                                                <span className="font-bold">Police</span>
                                            </div>
                                            <span className="text-xl font-display font-bold text-rose-500">{safetyResult.emergency_contacts.police}</span>
                                        </div>
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                                                    <Heart className="w-5 h-5 text-blue-500" />
                                                </div>
                                                <span className="font-bold">Ambulance</span>
                                            </div>
                                            <span className="text-xl font-display font-bold text-blue-400">{safetyResult.emergency_contacts.ambulance}</span>
                                        </div>
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                                                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                                                </div>
                                                <span className="font-bold">Fire Dept</span>
                                            </div>
                                            <span className="text-xl font-display font-bold text-orange-400">{safetyResult.emergency_contacts.fire}</span>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/5">
                                        <p className="text-xs text-muted-foreground italic flex items-center gap-2">
                                            <Info className="w-3 h-3 shrink-0" />
                                            {safetyResult.emergency_contacts.embassy_info}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Alerts & Health Intelligence Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Real-time Alerts */}
                                <div id="alerts-section" className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 shadow-2xl space-y-8">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-bold flex items-center gap-3">
                                            <Megaphone className="text-amber-500 w-6 h-6" />
                                            Active Alerts
                                        </h3>
                                        <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse">
                                            {safetyResult.alerts?.length || 0} Significance
                                        </Badge>
                                    </div>
                                    <div className="space-y-4">
                                        {safetyResult.alerts && safetyResult.alerts.length > 0 ? (
                                            safetyResult.alerts.map((alert, idx) => (
                                                <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden">
                                                    <div className={`absolute top-0 left-0 w-1 h-full ${alert.severity === 'critical' ? 'bg-rose-500' : alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h4 className="font-bold text-sm">{alert.title}</h4>
                                                        <span className="text-[10px] text-muted-foreground">{alert.date}</span>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground leading-relaxed">{alert.description}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5 text-center">
                                                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                                                <p className="text-sm font-bold text-muted-foreground">No active threats detected.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Health Intelligence */}
                                <div id="health-section" className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 shadow-2xl space-y-8">
                                    <h3 className="text-2xl font-bold flex items-center gap-3">
                                        <HeartPulse className="text-emerald-500 w-6 h-6" />
                                        Health Intelligence
                                    </h3>

                                    <div className="space-y-6">
                                        {/* Diseases */}
                                        <div className="space-y-3">
                                            <h4 className="text-xs uppercase font-bold tracking-widest text-rose-400 flex items-center gap-2">
                                                <Tent className="w-3 h-3" /> Disease Risks
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {safetyResult.health_advisories?.diseases?.map((d, i) => (
                                                    <Badge key={i} variant="outline" className="bg-rose-500/10 text-rose-500 border-rose-500/20">{d}</Badge>
                                                )) || <span className="text-xs text-muted-foreground">None reported</span>}
                                            </div>
                                        </div>

                                        {/* Vaccinations */}
                                        <div className="space-y-3">
                                            <h4 className="text-xs uppercase font-bold tracking-widest text-blue-400 flex items-center gap-2">
                                                <Syringe className="w-3 h-3" /> Recommended Vax
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {safetyResult.health_advisories?.vaccinations?.map((v, i) => (
                                                    <Badge key={i} variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">{v}</Badge>
                                                )) || <span className="text-xs text-muted-foreground">Standard routine only</span>}
                                            </div>
                                        </div>

                                        {/* Water */}
                                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-start gap-4">
                                            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                                                <Droplet className="w-4 h-4 text-emerald-500" />
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold uppercase tracking-wide text-emerald-500 mb-1">Water Safety</div>
                                                <p className="text-xs text-muted-foreground leading-relaxed">{safetyResult.health_advisories?.water_safety || "Data unavailable"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Physical Facilities Registry */}
                            <div className="glass-panel-strong rounded-[2.5rem] p-10 border border-white/10 shadow-2xl space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Building2 className="w-6 h-6 text-primary" />
                                    </div>
                                    <h3 className="text-2xl font-bold">Physical Facilities Registry</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    {/* Hospitals */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-blue-400 flex items-center gap-2">
                                            <HeartPulse className="w-4 h-4" /> Hospitals & Medical
                                        </h4>
                                        <div className="space-y-3">
                                            {safetyResult.facilities.hospitals.map((h, i) => (
                                                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all">
                                                    <div className="font-bold text-sm mb-1">{h.name}</div>
                                                    <div className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                                                        <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-blue-500" /> {h.address}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Police Stations */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-rose-500 flex items-center gap-2">
                                            <ShieldCheck className="w-4 h-4" /> Law Enforcement
                                        </h4>
                                        <div className="space-y-3">
                                            {safetyResult.facilities.police_stations.map((p, i) => (
                                                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-rose-500/30 transition-all">
                                                    <div className="font-bold text-sm mb-1">{p.name}</div>
                                                    <div className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                                                        <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-rose-500" /> {p.address}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Fire Stations */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-orange-500 flex items-center gap-2">
                                            <Flame className="w-4 h-4" /> Fire & Rescue
                                        </h4>
                                        <div className="space-y-3">
                                            {safetyResult.facilities.fire_stations.map((f, i) => (
                                                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-orange-500/30 transition-all">
                                                    <div className="font-bold text-sm mb-1">{f.name}</div>
                                                    <div className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                                                        <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-orange-500" /> {f.address}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tips Overlay */}
                            <div className="glass-panel rounded-[2rem] p-8 border border-white/5">
                                <div className="flex items-center gap-4 mb-6">
                                    <Ghost className="w-6 h-6 text-primary" />
                                    <h4 className="font-bold text-lg">AI Safety Briefing</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {safetyResult.safety_tips.map((tip, idx) => (
                                        <div key={idx} className="flex gap-4 p-4 rounded-xl bg-white/5">
                                            <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{idx + 1}</div>
                                            <p className="text-xs font-medium leading-relaxed">{tip}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24">
                    {safetyStats.map((stat, idx) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + idx * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="glass-panel p-8 rounded-[2rem] border border-white/5 text-center relative overflow-hidden group"
                        >
                            <div className={`${stat.bg} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                                <stat.icon className={`w-8 h-8 ${stat.color}`} />
                            </div>
                            <div className="text-3xl font-display font-bold mb-2">{stat.value}</div>
                            <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">{stat.label}</div>
                        </motion.div>
                    ))}
                </div>

                {/* Feature Blocks */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {categories.map((cat, idx) => (
                        <motion.div
                            key={cat.title}
                            onClick={() => handleFeatureClick(cat.title)}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + idx * 0.1 }}
                            className="glass-panel-strong p-10 rounded-[2.5rem] border border-white/10 relative overflow-hidden group hover:border-primary/30 transition-all cursor-pointer"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12 group-hover:rotate-45 transition-transform">
                                <cat.icon className="w-32 h-32" />
                            </div>

                            <div className="flex justify-between items-start mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5">
                                    <cat.icon className={`w-7 h-7 ${cat.color}`} />
                                </div>
                                <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tighter border-primary/20">
                                    {cat.status}
                                </Badge>
                            </div>

                            <h3 className="text-2xl font-bold mb-4">{cat.title}</h3>
                            <p className="text-muted-foreground leading-relaxed mb-8">
                                {cat.description}
                            </p>

                            <div className="flex items-center gap-2 text-sm font-bold text-primary group-hover:gap-3 transition-all">
                                Access Console <Shield className="w-4 h-4" />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Emergency Overlay (Bottom Right) */}
                <motion.div
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1, type: "spring" }}
                    className="fixed bottom-8 right-8 z-50"
                >
                    <Button
                        className="h-16 px-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-2xl shadow-rose-500/20 flex items-center gap-4 group"
                    >
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                            <Phone className="w-5 h-5 fill-white" />
                        </div>
                        <div className="text-left">
                            <div className="text-xs uppercase font-bold tracking-widest opacity-80">SOS Emergency</div>
                            <div className="text-sm font-bold">One-Tap Assistance</div>
                        </div>
                    </Button>
                </motion.div>
            </main>
        </div>
    );
}

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import {
    LayoutDashboard,
    Map as MapIcon,
    Sparkles,
    Users,
    Settings,
    TrendingUp,
    ShieldCheck,
    Trash2,
    CheckCircle,
    XCircle,
    Clock,
    Globe,
    Activity,
    ChevronRight,
    Search,
    MoreVertical,
    ArrowUpRight,
    Database
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

// Mock Data for the Admin Dashboard
const STATS = [
    { label: "Total Itineraries", value: "1,284", icon: MapIcon, change: "+12.5%", color: "blue" },
    { label: "Hidden Gems Submissions", value: "48", icon: Sparkles, change: "+3", color: "emerald" },
    { label: "Active Travelers", value: "12,402", icon: Users, change: "+18%", color: "purple" },
    { label: "AI Tokens Used", value: "852k", icon: Database, change: "-2%", color: "amber" },
];

const PENDING_GEMS = [
    { id: "g1", title: "Midnight Ramen", city: "Osaka", user: "Hiroshi_88", time: "2h ago", status: "pending" },
    { id: "g2", title: "Cliffside Monastery", city: "Meteora", user: "TravelLover", time: "5h ago", status: "pending" },
    { id: "g3", title: "The Blue Grotto", city: "Capri", user: "MarcoPolo", time: "1d ago", status: "pending" },
];

const RECENT_ITINERARIES = [
    { id: "it1", destination: "Paris & Lyon, France", budget: "Luxury", status: "Completed", date: "Jan 07, 2026" },
    { id: "it2", destination: "Tokyo, Japan", budget: "Mid-range", status: "Processing", date: "Jan 07, 2026" },
    { id: "it3", destination: "Bali, Indonesia", budget: "Budget", status: "Completed", date: "Jan 06, 2026" },
];

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [gems, setGems] = useState(PENDING_GEMS);

    const handleGemAction = (id: string, action: 'approve' | 'reject') => {
        setGems(prev => prev.filter(g => g.id !== id));
        toast.success(action === 'approve' ? "Gem approved and published!" : "Submission rejected.", {
            icon: action === 'approve' ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-500" />
        });
    };

    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            <div className="pt-24 pb-12 bg-muted/30 border-b border-border/50">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <ShieldCheck className="w-6 h-6 text-primary" />
                                <h1 className="text-3xl font-display font-bold">Admin Command Center</h1>
                            </div>
                            <p className="text-muted-foreground">Global overview and management of the WandrAI ecosystem.</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                System Healthy
                            </div>
                            <div className="p-2 rounded-xl bg-card border border-border/50">
                                <Settings className="w-5 h-5 text-muted-foreground" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="container mx-auto px-4 py-12">
                <Tabs defaultValue="overview" className="space-y-12">
                    <TabsList className="bg-muted/50 p-1 border border-border/50 rounded-2xl h-14 w-full md:w-auto overflow-x-auto overflow-y-hidden">
                        <TabsTrigger value="overview" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <LayoutDashboard className="w-4 h-4 mr-2" /> Overview
                        </TabsTrigger>
                        <TabsTrigger value="gems" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Sparkles className="w-4 h-4 mr-2" /> Submissions
                        </TabsTrigger>
                        <TabsTrigger value="itineraries" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <MapIcon className="w-4 h-4 mr-2" /> Itineraries
                        </TabsTrigger>
                        <TabsTrigger value="users" className="rounded-xl px-8 h-full data-[state=active]:bg-card data-[state=active]:shadow-lg">
                            <Users className="w-4 h-4 mr-2" /> Users
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-12 outline-none">
                        {/* Summary Cards */}
                        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {STATS.map((stat) => (
                                <motion.div
                                    whileHover={{ y: -5 }}
                                    key={stat.label}
                                    className="p-6 rounded-[2rem] bg-card border border-border/50 shadow-xl relative overflow-hidden group"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-2xl bg-${stat.color}-500/10`}>
                                            <stat.icon className={`w-6 h-6 text-${stat.color}-500`} />
                                        </div>
                                        <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'} flex items-center gap-1`}>
                                            <TrendingUp className="w-3 h-3" /> {stat.change}
                                        </span>
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-3xl font-bold font-display">{stat.value}</h3>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </section>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* System Status Graph Mockup */}
                            <section className="lg:col-span-2 p-8 rounded-[2.5rem] bg-card border border-border/50 shadow-xl overflow-hidden relative">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-xl font-bold font-display">Generation Traffic</h3>
                                    <Select defaultValue="7d">
                                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/50 text-sm font-bold border border-border/50">
                                            Last 7 Days <ChevronDown className="w-4 h-4" />
                                        </button>
                                    </Select>
                                </div>
                                <div className="h-64 flex items-end gap-3 px-2">
                                    {[35, 65, 45, 80, 55, 95, 75].map((val, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            animate={{ height: `${val}%` }}
                                            transition={{ delay: i * 0.1, duration: 1 }}
                                            className="grow bg-primary/20 rounded-t-xl relative group"
                                        >
                                            <div className="absolute inset-x-0 bottom-0 bg-primary rounded-t-xl opacity-20 group-hover:opacity-100 transition-opacity" />
                                        </motion.div>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-4 text-[10px] uppercase font-bold text-muted-foreground tracking-widest px-2">
                                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                                </div>
                            </section>

                            {/* Server Health */}
                            <section className="p-8 rounded-[2.5rem] bg-card border border-border/50 shadow-xl">
                                <h3 className="text-xl font-bold font-display mb-8">System Health</h3>
                                <div className="space-y-6">
                                    {[
                                        { app: "Gemini 1.5 Flash", icon: Sparkles, status: "Active", latency: "165ms" },
                                        { app: "Google Maps", icon: Globe, status: "Active", latency: "85ms" },
                                        { app: "Database", icon: Database, status: "Healthy", latency: "12ms" },
                                        { app: "Auth Service", icon: ShieldCheck, status: "Active", latency: "45ms" },
                                    ].map((service) => (
                                        <div key={service.app} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/30">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 rounded-lg bg-card border border-border/50">
                                                    <service.icon className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">{service.app}</p>
                                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">{service.latency}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-bold uppercase">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                {service.status}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </TabsContent>

                    <TabsContent value="gems" className="outline-none">
                        <div className="bg-card border border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                            <div className="p-8 border-b border-border/50 flex justify-between items-center">
                                <h3 className="text-2xl font-bold font-display">Gem Verification Queue</h3>
                                <div className="flex items-center gap-2">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input
                                            placeholder="Search submissions..."
                                            className="bg-muted/50 border border-border/50 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 ring-primary/20 transition-all"
                                        />
                                    </div>
                                    <button className="p-2 rounded-xl bg-muted hover:bg-muted/80 border border-border/50 transition-colors">
                                        <Activity className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-muted/30 border-b border-border/50">
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Gem Details</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Submitted By</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Time</th>
                                            <th className="px-8 py-4 text-left text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Status</th>
                                            <th className="px-8 py-4 text-right text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/50">
                                        <AnimatePresence>
                                            {gems.map((gem) => (
                                                <motion.tr
                                                    key={gem.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="hover:bg-muted/20 transition-colors group"
                                                >
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                                <Sparkles className="w-5 h-5 text-emerald-500" />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold">{gem.title}</p>
                                                                <p className="text-xs text-muted-foreground">{gem.city}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-500" />
                                                            <span className="text-sm font-medium">{gem.user}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className="text-sm text-muted-foreground flex items-center gap-2">
                                                            <Clock className="w-3.5 h-3.5" /> {gem.time}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <Badge variant="outline" className="bg-amber-500/5 text-amber-500 border-amber-500/20 px-3 py-1 font-bold">
                                                            {gem.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => handleGemAction(gem.id, 'reject')}
                                                                className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 transition-all flex items-center justify-center"
                                                            >
                                                                <XCircle className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleGemAction(gem.id, 'approve')}
                                                                className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white border border-emerald-500/20 transition-all flex items-center justify-center"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button className="w-10 h-10 rounded-xl bg-muted text-muted-foreground border border-border/50 transition-all flex items-center justify-center">
                                                                <MoreVertical className="w-5 h-5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="itineraries" className="outline-none">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {RECENT_ITINERARIES.map((itinerary) => (
                                <div key={itinerary.id} className="p-6 rounded-[2rem] bg-card border border-border/50 shadow-xl group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 rounded-2xl bg-primary/10">
                                            <MapIcon className="w-6 h-6 text-primary" />
                                        </div>
                                        <Badge className="bg-muted text-foreground border-border/50">
                                            {itinerary.budget}
                                        </Badge>
                                    </div>
                                    <h4 className="text-xl font-bold font-display mb-2">{itinerary.destination}</h4>
                                    <div className="space-y-4 mb-6">
                                        <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                                            <span className="text-muted-foreground">Generated On</span>
                                            <span>{itinerary.date}</span>
                                        </div>
                                        <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                                            <span className="text-muted-foreground">Status</span>
                                            <span className={itinerary.status === 'Completed' ? 'text-emerald-500' : 'text-amber-500'}>
                                                {itinerary.status}
                                            </span>
                                        </div>
                                    </div>
                                    <button className="w-full py-4 bg-muted hover:bg-muted/80 rounded-2xl font-bold border border-border/50 transition-all flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                                        View Data <ArrowUpRight className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
}

const ChevronDown = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>
);

const Select = ({ children, defaultValue }: { children: any, defaultValue: string }) => {
    return <div className="relative inline-block text-left">{children}</div>;
};
